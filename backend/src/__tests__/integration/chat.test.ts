import http from "http";
import { AddressInfo } from "net";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { io as ioClient, Socket as ClientSocket } from "socket.io-client";
import type { Server } from "socket.io";

import app from "../../index";
import Donor from "../../models/donor.model";
import NGO from "../../models/ngo.model";
import Donation from "../../models/donation.model";
import Notification from "../../models/notification.model";
import RewardHistory from "../../models/rewardHistory.model";
import Conversation from "../../models/conversation.model";
import Message from "../../models/message.model";
import { SECRET_KEY, CHAT_MESSAGE_MAX_LENGTH } from "../../config/constant";
import { createSocketServer } from "../../socket";
import { setSocketServer } from "../../socket/socket.emitter";
import { chatService, messageRateLimiter } from "../../services/chat.service";
import { migrateConversationsToPairs } from "../../services/chatMigration.service";
import { buildIceServers, callService } from "../../services/call.service";
import { resetCallLimiters } from "../../socket/call.gateway";

const sign = (id: string, role: string, expiresIn: string | number = "7d") =>
  jwt.sign({ id, role }, SECRET_KEY, { expiresIn } as jwt.SignOptions);

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

const waitFor = <T = any>(
  socket: ClientSocket,
  event: string,
  predicate: (payload: T) => boolean = () => true,
  timeoutMs = 3000,
): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, handler);
      reject(new Error(`Timed out waiting for ${event}`));
    }, timeoutMs);
    const handler = (payload: T) => {
      if (!predicate(payload)) return;
      clearTimeout(timer);
      socket.off(event, handler);
      resolve(payload);
    };
    socket.on(event, handler);
  });

const emitAck = (socket: ClientSocket, event: string, payload: unknown) =>
  new Promise<any>((resolve) => socket.emit(event, payload, resolve));

describe("Donor ↔ NGO Chat Integration Tests", () => {
  let httpServer: http.Server;
  let io: Server;
  let baseUrl: string;
  const sockets: ClientSocket[] = [];

  let donorId: string;
  let otherDonorId: string;
  let ngo1Id: string;
  let ngo2Id: string;
  let unverifiedNgoId: string;
  let adminId: string;

  let donorToken: string;
  let otherDonorToken: string;
  let ngo1Token: string;
  let ngo2Token: string;
  let unverifiedNgoToken: string;
  let adminToken: string;

  const connect = (token: string) =>
    new Promise<ClientSocket>((resolve, reject) => {
      const socket = ioClient(baseUrl, {
        auth: { token },
        transports: ["websocket"],
        reconnection: false,
        forceNew: true,
      });
      sockets.push(socket);
      socket.once("connect", () => resolve(socket));
      socket.once("connect_error", reject);
    });

  // A verified NGO with no history with the donor (pair-level status tests)
  let freshNgoCount = 0;
  const createFreshNgo = async () => {
    const n = `fresh${++freshNgoCount}`;
    const ngo = await NGO.create({
      organizationName: `Helping Hands ${n}`,
      registrationNumber: `REG-${n}`,
      yearEstablished: "2015",
      contactPerson: `Contact ${n}`,
      email: `ngo_${n}@example.com`,
      password: "not-used-for-login",
      impactDescription: "Community support",
      isVerified: true,
    });
    return { id: ngo._id.toString(), token: sign(ngo._id.toString(), "ngo") };
  };

  const createApprovedDonation = async (title = "Winter Jackets") =>
    Donation.create({
      donorId,
      category: "Clothes",
      title,
      description: "Warm jackets for children",
      quantity: 10,
      unit: "Pieces",
      pickupAddress: "Kathmandu",
      adminStatus: "Approved",
      status: "Available",
    });

  const claim = (donationId: string, token: string) =>
    request(app)
      .post(`/api/v1/donation/ngo/${donationId}/claim`)
      .set(auth(token))
      .send({});

  const conversationFor = (donationId: string, token: string) =>
    request(app)
      .get(`/api/v1/chat/donations/${donationId}/conversation`)
      .set(auth(token));

  const send = (
    conversationId: string,
    token: string,
    body: Record<string, unknown>,
  ) =>
    request(app)
      .post(`/api/v1/chat/conversations/${conversationId}/messages`)
      .set(auth(token))
      .send(body);

  const cleanDb = async () => {
    await Promise.all([
      Donor.deleteMany({}),
      NGO.deleteMany({}),
      Donation.deleteMany({}),
      Notification.deleteMany({}),
      RewardHistory.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
    ]);
  };

  beforeAll(async () => {
    await cleanDb();
    // Unique/partial indexes must exist for the duplicate-prevention tests
    await Promise.all([Conversation.syncIndexes(), Message.syncIndexes()]);

    const password = await bcrypt.hash("password123", 10);
    const makeDonor = (n: string, role: "donor" | "admin" = "donor") =>
      Donor.create({
        username: `chat_${n}`,
        fullName: `Chat ${n}`,
        email: `chat_${n}@example.com`,
        password,
        phoneNumber: "9800000000",
        role,
      });
    const makeNgo = (n: string, isVerified: boolean) =>
      NGO.create({
        organizationName: `Helping Hands ${n}`,
        registrationNumber: `REG-${n}`,
        yearEstablished: "2015",
        contactPerson: `Contact ${n}`,
        email: `ngo_${n}@example.com`,
        password,
        impactDescription: "Community support",
        isVerified,
      });

    const [donor, otherDonor, admin, ngo1, ngo2, unverified] =
      await Promise.all([
        makeDonor("donor"),
        makeDonor("other"),
        makeDonor("admin", "admin"),
        makeNgo("one", true),
        makeNgo("two", true),
        makeNgo("three", false),
      ]);

    donorId = donor._id.toString();
    otherDonorId = otherDonor._id.toString();
    adminId = admin._id.toString();
    ngo1Id = ngo1._id.toString();
    ngo2Id = ngo2._id.toString();
    unverifiedNgoId = unverified._id.toString();

    donorToken = sign(donorId, "donor");
    otherDonorToken = sign(otherDonorId, "donor");
    adminToken = sign(adminId, "admin");
    ngo1Token = sign(ngo1Id, "ngo");
    ngo2Token = sign(ngo2Id, "ngo");
    unverifiedNgoToken = sign(unverifiedNgoId, "ngo");

    httpServer = http.createServer(app);
    io = createSocketServer(httpServer);
    await new Promise<void>((resolve) => httpServer.listen(0, resolve));
    baseUrl = `http://localhost:${(httpServer.address() as AddressInfo).port}`;
  });

  afterEach(() => {
    sockets.splice(0).forEach((s) => s.disconnect());
    messageRateLimiter.reset();
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => io.close(() => resolve()));
    setSocketServer(null);
    await cleanDb();
  });

  // ─────────────────────────────────────────────────────────────
  describe("Conversation availability", () => {
    it("does not offer a chat for an unclaimed donation", async () => {
      const donation = await createApprovedDonation();

      const res = await conversationFor(donation._id.toString(), donorToken);

      expect(res.status).toBe(404);
      expect(await Conversation.countDocuments({ donationId: donation._id })).toBe(0);
    });

    it("rejects a claim from an unverified NGO and creates no conversation", async () => {
      const donation = await createApprovedDonation();

      const res = await claim(donation._id.toString(), unverifiedNgoToken);

      expect(res.status).toBe(403);
      expect(await Conversation.countDocuments({ donationId: donation._id })).toBe(0);
      const fresh = await Donation.findById(donation._id);
      expect(fresh?.status).toBe("Available");
    });

    it("rejects a claim on a donation that is not approved", async () => {
      const donation = await createApprovedDonation();
      await Donation.updateOne({ _id: donation._id }, { adminStatus: "Pending" });

      const res = await claim(donation._id.toString(), ngo1Token);

      expect(res.status).toBe(400);
      expect(await Conversation.countDocuments({ donationId: donation._id })).toBe(0);
    });

    it("opens one shared conversation for the donor and the claiming NGO", async () => {
      const donation = await createApprovedDonation();
      const id = donation._id.toString();

      const claimRes = await claim(id, ngo1Token);
      expect(claimRes.status).toBe(200);

      const ngoView = await conversationFor(id, ngo1Token);
      const donorView = await conversationFor(id, donorToken);

      expect(ngoView.status).toBe(200);
      expect(donorView.status).toBe(200);
      expect(ngoView.body.data._id).toBe(donorView.body.data._id);
      expect(ngoView.body.data.status).toBe("active");
      expect(ngoView.body.data.canSend).toBe(true);
      expect(donorView.body.data.participant.name).toBe("Helping Hands one");
      expect(donorView.body.data.participant.isVerified).toBe(true);
      expect(ngoView.body.data.participant.name).toBe("Chat donor");
      // Conversations are per person, not per donation
      expect(ngoView.body.data).not.toHaveProperty("donation");
      // No credentials or private fields leak through participant data
      expect(JSON.stringify(donorView.body.data)).not.toMatch(/password|email/);
    });

    it("lets only participants list a conversation", async () => {
      const donation = await createApprovedDonation();
      await claim(donation._id.toString(), ngo1Token);

      const donorList = await request(app)
        .get("/api/v1/chat/conversations")
        .set(auth(donorToken));
      const otherList = await request(app)
        .get("/api/v1/chat/conversations")
        .set(auth(otherDonorToken));

      expect(donorList.status).toBe(200);
      expect(donorList.body.data.length).toBeGreaterThan(0);
      expect(donorList.body.meta).toMatchObject({ page: 1, limit: 20 });
      expect(otherList.body.data).toHaveLength(0);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Duplicate prevention", () => {
    it("lets exactly one of several concurrent claims win, with one conversation", async () => {
      const donation = await createApprovedDonation();
      const id = donation._id.toString();

      const results = await Promise.all([
        claim(id, ngo1Token),
        claim(id, ngo2Token),
        claim(id, ngo1Token),
        claim(id, ngo2Token),
      ]);

      expect(results.filter((r) => r.status === 200)).toHaveLength(1);
      expect(await Conversation.countDocuments({ donationId: donation._id })).toBe(1);
      expect(await RewardHistory.countDocuments({ donationId: donation._id })).toBe(1);
    });

    it("resolves repeated conversation setup for the same pair to one document", async () => {
      const donation = await createApprovedDonation();
      await claim(donation._id.toString(), ngo1Token);
      const claimed = (await Donation.findById(donation._id))!;

      const results = await Promise.all(
        Array.from({ length: 5 }, () => chatService.openConversationForClaim(claimed)),
      );

      const ids = new Set(results.map((c) => c!._id.toString()));
      expect(ids.size).toBe(1);
      expect(await Conversation.countDocuments({ donationId: donation._id })).toBe(1);
      expect(await Conversation.countDocuments({ donorId, ngoId: ngo1Id })).toBe(1);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Messaging over REST", () => {
    let donationId: string;
    let conversationId: string;

    beforeAll(async () => {
      const donation = await createApprovedDonation("Rice Bags");
      donationId = donation._id.toString();
      await claim(donationId, ngo1Token);
      conversationId = (await conversationFor(donationId, donorToken)).body.data._id;
    });

    it("persists messages from both sides and returns them in order", async () => {
      const a = await send(conversationId, donorToken, { message: "  Hello NGO  " });
      const b = await send(conversationId, ngo1Token, { message: "Hi! Pickup tomorrow?" });

      expect(a.status).toBe(201);
      expect(a.body.data.message).toBe("Hello NGO"); // trimmed server side
      expect(a.body.data.senderRole).toBe("donor");
      expect(b.body.data.senderRole).toBe("ngo");

      // A fresh fetch (e.g. after a page refresh) returns the same history
      const history = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}/messages`)
        .set(auth(donorToken));

      expect(history.status).toBe(200);
      expect(history.body.data.messages.map((m: any) => m.message)).toEqual([
        "Hello NGO",
        "Hi! Pickup tomorrow?",
      ]);
    });

    it("pages back through older messages with a cursor", async () => {
      for (let i = 1; i <= 5; i++) {
        await send(conversationId, donorToken, { message: `page ${i}` });
      }

      const first = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}/messages?limit=3`)
        .set(auth(ngo1Token));
      expect(first.body.data.messages.map((m: any) => m.message)).toEqual([
        "page 3",
        "page 4",
        "page 5",
      ]);
      expect(first.body.data.hasMore).toBe(true);

      const second = await request(app)
        .get(
          `/api/v1/chat/conversations/${conversationId}/messages?limit=3&before=${first.body.data.nextCursor}`,
        )
        .set(auth(ngo1Token));
      expect(second.body.data.messages.map((m: any) => m.message)).toEqual([
        "Hi! Pickup tomorrow?",
        "page 1",
        "page 2",
      ]);
    });

    it("tracks unread counts and clears them when read", async () => {
      // Both sides read everything first
      for (const token of [donorToken, ngo1Token]) {
        await request(app)
          .put(`/api/v1/chat/conversations/${conversationId}/read`)
          .set(auth(token));
      }

      const before = await request(app).get("/api/v1/chat/unread-count").set(auth(donorToken));
      expect(before.body.data.count).toBe(0);

      await send(conversationId, ngo1Token, { message: "Are you home at 10?" });
      await send(conversationId, ngo1Token, { message: "Or 11?" });

      const after = await request(app).get("/api/v1/chat/unread-count").set(auth(donorToken));
      expect(after.body.data.count).toBe(2);

      const list = await request(app).get("/api/v1/chat/conversations").set(auth(donorToken));
      const summary = list.body.data.find((c: any) => c._id === conversationId);
      expect(summary.unreadCount).toBe(2);
      expect(summary.lastMessage).toBe("Or 11?");
      expect(summary.lastMessageFromMe).toBe(false);

      // Sender's own messages never count as unread for them
      const ngoCount = await request(app).get("/api/v1/chat/unread-count").set(auth(ngo1Token));
      expect(ngoCount.body.data.count).toBe(0);

      const read = await request(app)
        .put(`/api/v1/chat/conversations/${conversationId}/read`)
        .set(auth(donorToken));
      expect(read.body.data).toMatchObject({ markedCount: 2, unreadTotal: 0 });

      const latest = await Message.findOne({ message: "Or 11?" });
      expect(latest!.readBy.map(String)).toContain(donorId);
    });

    it("rejects empty, whitespace-only, missing and over-long messages", async () => {
      const cases = [
        { message: "" },
        { message: "     " },
        {},
        { message: 42 },
        { message: "x".repeat(CHAT_MESSAGE_MAX_LENGTH + 1) },
      ];

      for (const body of cases) {
        const res = await send(conversationId, donorToken, body);
        expect(res.status).toBe(400);
      }
      const ok = await send(conversationId, donorToken, {
        message: "x".repeat(CHAT_MESSAGE_MAX_LENGTH),
      });
      expect(ok.status).toBe(201);
    });

    it("treats a retried send with the same clientMessageId as one message", async () => {
      const body = { message: "Retry me", clientMessageId: "retry-0001-abcd" };

      const first = await send(conversationId, donorToken, body);
      const second = await send(conversationId, donorToken, body);

      expect(first.status).toBe(201);
      expect(second.status).toBe(200);
      expect(second.body.data._id).toBe(first.body.data._id);
      expect(await Message.countDocuments({ clientMessageId: "retry-0001-abcd" })).toBe(1);
    });

    it("rate-limits message floods", async () => {
      messageRateLimiter.reset();
      const statuses: number[] = [];
      for (let i = 0; i < 16; i++) {
        statuses.push((await send(conversationId, ngo1Token, { message: `flood ${i}` })).status);
      }
      expect(statuses.slice(0, 15).every((s) => s === 201)).toBe(true);
      expect(statuses[15]).toBe(429);
    });

    it("hides the conversation from non-participants", async () => {
      const attempts = [
        request(app).get(`/api/v1/chat/conversations/${conversationId}`).set(auth(otherDonorToken)),
        request(app).get(`/api/v1/chat/conversations/${conversationId}`).set(auth(ngo2Token)),
        request(app)
          .get(`/api/v1/chat/conversations/${conversationId}/messages`)
          .set(auth(ngo2Token)),
        send(conversationId, otherDonorToken, { message: "let me in" }),
        send(conversationId, ngo2Token, { message: "let me in" }),
        request(app)
          .put(`/api/v1/chat/conversations/${conversationId}/read`)
          .set(auth(ngo2Token)),
        conversationFor(donationId, ngo2Token),
        conversationFor(donationId, otherDonorToken),
      ];

      for (const res of await Promise.all(attempts)) {
        expect(res.status).toBe(404);
      }
      expect(await Message.countDocuments({ message: "let me in" })).toBe(0);
    });

    it("blocks admins, missing tokens, invalid ids and expired tokens", async () => {
      const admin = await request(app).get("/api/v1/chat/conversations").set(auth(adminToken));
      expect(admin.status).toBe(403);

      const anonymous = await request(app).get("/api/v1/chat/conversations");
      expect(anonymous.status).toBe(401);

      const badId = await request(app)
        .get("/api/v1/chat/conversations/not-an-id")
        .set(auth(donorToken));
      expect(badId.status).toBe(404);

      const expired = jwt.sign(
        { id: donorId, role: "donor", exp: Math.floor(Date.now() / 1000) - 60 },
        SECRET_KEY,
      );
      const expiredRes = await request(app).get("/api/v1/chat/conversations").set(auth(expired));
      expect(expiredRes.status).toBe(401);
      expect(expiredRes.body.message).toBe("Token expired");
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Donation workflow integration", () => {
    it("keeps one conversation per donor and NGO across all their donations", async () => {
      const ngo = await createFreshNgo();
      const first = await createApprovedDonation("Blankets");
      const second = await createApprovedDonation("School Bags");

      await claim(first._id.toString(), ngo.token);
      const chat = (await conversationFor(first._id.toString(), ngo.token)).body.data;
      await send(chat._id, ngo.token, { message: "About the blankets" });

      await claim(second._id.toString(), ngo.token);
      const again = (await conversationFor(second._id.toString(), donorToken)).body.data;

      // Same thread, now about the newest donation, with the earlier history
      expect(again._id).toBe(chat._id);
      expect(await Conversation.countDocuments({ donorId, ngoId: ngo.id })).toBe(1);
      const history = await request(app)
        .get(`/api/v1/chat/conversations/${chat._id}/messages`)
        .set(auth(donorToken));
      expect(history.body.data.messages.map((m: any) => m.message)).toEqual([
        "About the blankets",
      ]);

      // Either donation's "Message" button opens the same chat
      expect((await conversationFor(first._id.toString(), donorToken)).body.data._id).toBe(
        chat._id,
      );
      const donorList = (
        await request(app).get("/api/v1/chat/conversations?limit=50").set(auth(donorToken))
      ).body.data.filter((c: any) => c.participant._id === ngo.id);
      expect(donorList).toHaveLength(1);
    });

    it("closes the conversation only when no claim is left, and reuses it later", async () => {
      const ngo = await createFreshNgo();
      const other = await createFreshNgo();
      const first = await createApprovedDonation("Blankets");
      const second = await createApprovedDonation("Rice");
      const id1 = first._id.toString();
      const id2 = second._id.toString();

      await claim(id1, ngo.token);
      await claim(id2, ngo.token);
      const chat = (await conversationFor(id1, ngo.token)).body.data;
      await send(chat._id, ngo.token, { message: "We will collect soon" });
      const pointsAfterFirstClaim = (await Donor.findById(donorId))!.rewardPoints;

      // Releasing one donation leaves the chat open for the other
      await request(app).patch(`/api/v1/donation/ngo/${id2}/release`).set(auth(ngo.token));
      let stored = await Conversation.findById(chat._id);
      expect(stored!.status).toBe("active");
      expect(stored!.donationId.toString()).toBe(id1);

      // Releasing the last one closes it
      const release = await request(app)
        .patch(`/api/v1/donation/ngo/${id1}/release`)
        .set(auth(ngo.token));
      expect(release.status).toBe(200);
      stored = await Conversation.findById(chat._id);
      expect(stored!.status).toBe("closed");
      expect(stored!.closedReason).toBe("released");

      // No new messages, but history stays readable
      expect((await send(chat._id, ngo.token, { message: "still there?" })).status).toBe(403);
      const oldHistory = await request(app)
        .get(`/api/v1/chat/conversations/${chat._id}/messages`)
        .set(auth(donorToken));
      expect(oldHistory.body.data.messages).toHaveLength(1);

      // A different NGO claims → its own conversation with the donor
      expect((await claim(id1, other.token)).status).toBe(200);
      const otherChat = (await conversationFor(id1, other.token)).body.data;
      expect(otherChat._id).not.toBe(chat._id);
      expect(otherChat.status).toBe("active");
      expect((await conversationFor(id1, donorToken)).body.data._id).toBe(otherChat._id);
      // The first NGO still reaches its own chat, never the new one
      expect((await conversationFor(id1, ngo.token)).body.data._id).toBe(chat._id);
      const outsider = await request(app)
        .get(`/api/v1/chat/conversations/${otherChat._id}`)
        .set(auth(ngo.token));
      expect(outsider.status).toBe(404);
      // Re-claiming does not grant the donor reward points a second time
      expect((await Donor.findById(donorId))!.rewardPoints).toBe(pointsAfterFirstClaim);

      // The first NGO claims something new → the same chat reopens
      const third = await createApprovedDonation("Books");
      await claim(third._id.toString(), ngo.token);
      const reopened = (await conversationFor(third._id.toString(), ngo.token)).body.data;
      expect(reopened._id).toBe(chat._id);
      expect(reopened.status).toBe("active");
      expect((await send(chat._id, ngo.token, { message: "Back again" })).status).toBe(201);
      expect(await Conversation.countDocuments({ donorId, ngoId: ngo.id })).toBe(1);
    });

    it("keeps history after pickup and completion", async () => {
      const ngo = await createFreshNgo();
      const donation = await createApprovedDonation("Lentils");
      const id = donation._id.toString();
      await claim(id, ngo.token);
      const conversation = (await conversationFor(id, donorToken)).body.data;
      await send(conversation._id, donorToken, { message: "Thank you!" });

      await request(app).patch(`/api/v1/donation/ngo/${id}/pickup`).set(auth(ngo.token));
      const afterPickup = await request(app)
        .get(`/api/v1/chat/conversations/${conversation._id}`)
        .set(auth(donorToken));
      expect(afterPickup.body.data.status).toBe("active");

      const complete = await request(app)
        .patch(`/api/v1/donation/ngo/${id}/complete`)
        .set(auth(ngo.token));
      expect(complete.status).toBe(200);

      const afterComplete = await request(app)
        .get(`/api/v1/chat/conversations/${conversation._id}`)
        .set(auth(donorToken));
      expect(afterComplete.body.data.status).toBe("completed");

      const history = await request(app)
        .get(`/api/v1/chat/conversations/${conversation._id}/messages`)
        .set(auth(ngo.token));
      expect(history.body.data.messages.map((m: any) => m.message)).toContain("Thank you!");
    });

    it("closes the conversation when the donation is deleted", async () => {
      const ngo = await createFreshNgo();
      const donation = await createApprovedDonation("Old Shoes");
      const id = donation._id.toString();
      await claim(id, ngo.token);
      const conversation = (await conversationFor(id, donorToken)).body.data;

      const del = await request(app).delete(`/api/v1/donation/${id}`).set(auth(donorToken));
      expect(del.status).toBe(200);

      const closed = await Conversation.findById(conversation._id);
      expect(closed!.status).toBe("closed");
      expect(closed!.closedReason).toBe("donation_deleted");

      // The deleted donation no longer appears in the profile
      const profile = await request(app)
        .get(`/api/v1/chat/conversations/${conversation._id}/profile`)
        .set(auth(donorToken));
      expect(profile.body.data.donations).toEqual([]);
    });

    it("creates the conversation on first access for claims made before chat existed", async () => {
      const donation = await createApprovedDonation("Legacy Claim");
      await Donation.updateOne(
        { _id: donation._id },
        { status: "Claimed", claimedByNgoId: ngo1Id, claimedAt: new Date() },
      );

      const res = await conversationFor(donation._id.toString(), donorToken);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("active");
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Delete chat (for one participant only)", () => {
    let donationId: string;
    let conversationId: string;

    const listIds = async (token: string) =>
      (await request(app).get("/api/v1/chat/conversations").set(auth(token))).body.data.map(
        (c: any) => c._id,
      );
    const hide = (id: string, token: string, body: Record<string, unknown> = {}) =>
      request(app).delete(`/api/v1/chat/conversations/${id}`).set(auth(token)).send(body);
    const unread = async (token: string) =>
      (await request(app).get("/api/v1/chat/unread-count").set(auth(token))).body.data.count;
    const history = async (id: string, token: string) =>
      (
        await request(app)
          .get(`/api/v1/chat/conversations/${id}/messages`)
          .set(auth(token))
      ).body.data.messages;

    beforeEach(async () => {
      // The donor ↔ NGO conversation is shared across donations; start clean
      await Promise.all([Conversation.deleteMany({}), Message.deleteMany({})]);
      const donation = await createApprovedDonation("Hide Me Donation");
      donationId = donation._id.toString();
      await claim(donationId, ngo1Token);
      conversationId = (await conversationFor(donationId, donorToken)).body.data._id;
      await send(conversationId, donorToken, { message: "First message" });
      await send(conversationId, ngo1Token, { message: "Reply from NGO" });
    });

    it("hides the chat for the requester only and keeps every record", async () => {
      const messagesBefore = await Message.countDocuments({ conversationId });

      const res = await hide(conversationId, donorToken);

      expect(res.status).toBe(200);
      expect(res.body.data.conversationId).toBe(conversationId);
      expect(await listIds(donorToken)).not.toContain(conversationId);
      // The NGO's view is untouched
      expect(await listIds(ngo1Token)).toContain(conversationId);
      const ngoHistory = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}/messages`)
        .set(auth(ngo1Token));
      expect(ngoHistory.body.data.messages).toHaveLength(2);

      // Nothing was deleted from the database
      const stored = await Conversation.findById(conversationId);
      expect(stored).not.toBeNull();
      expect(stored!.status).toBe("active");
      expect(stored!.hiddenFor.map(String)).toEqual([donorId]);
      expect(await Message.countDocuments({ conversationId })).toBe(messagesBefore);
      const donation = await Donation.findById(donationId);
      expect(donation!.status).toBe("Claimed");
      expect(donation!.claimedByNgoId!.toString()).toBe(ngo1Id);

      // Hiding twice is harmless
      expect((await hide(conversationId, donorToken)).status).toBe(200);
    });

    it("excludes hidden chats from the requester's unread total", async () => {
      await request(app).put(`/api/v1/chat/conversations/${conversationId}/read`).set(auth(donorToken));
      // Other conversations from earlier tests may carry unread messages
      const baseline = await unread(donorToken);

      await Message.create({
        conversationId,
        senderId: ngo1Id,
        senderRole: "ngo",
        message: "Unread while visible",
        readBy: [ngo1Id],
      });
      expect(await unread(donorToken)).toBe(baseline + 1);

      const res = await hide(conversationId, donorToken);
      expect(res.body.data.unreadTotal).toBe(baseline);
      expect(await unread(donorToken)).toBe(baseline);
    });

    it("brings the chat back for both sides when a new message arrives", async () => {
      await hide(conversationId, donorToken);
      await hide(conversationId, ngo1Token);
      expect(await listIds(donorToken)).not.toContain(conversationId);
      expect(await listIds(ngo1Token)).not.toContain(conversationId);

      // NGO (who also hid it) sends → reappears for sender and recipient
      const sent = await send(conversationId, ngo1Token, { message: "Are you still there?" });
      expect(sent.status).toBe(201);

      expect(await listIds(donorToken)).toContain(conversationId);
      expect(await listIds(ngo1Token)).toContain(conversationId);
      expect((await Conversation.findById(conversationId))!.hiddenFor).toHaveLength(0);

      // Both deleted it, so both start fresh — but nothing was removed
      for (const token of [donorToken, ngo1Token]) {
        expect((await history(conversationId, token)).map((m: any) => m.message)).toEqual([
          "Are you still there?",
        ]);
      }
      expect(await Message.countDocuments({ conversationId })).toBe(3);
    });

    it("clears history for the deleter only and starts them fresh", async () => {
      await hide(conversationId, donorToken);

      // The NGO keeps everything and carries on normally
      expect((await history(conversationId, ngo1Token)).map((m: any) => m.message)).toEqual([
        "First message",
        "Reply from NGO",
      ]);
      expect((await send(conversationId, ngo1Token, { message: "New update" })).status).toBe(201);
      expect((await history(conversationId, ngo1Token)).map((m: any) => m.message)).toEqual([
        "First message",
        "Reply from NGO",
        "New update",
      ]);

      // The donor only sees what arrived after they deleted the chat
      expect((await history(conversationId, donorToken)).map((m: any) => m.message)).toEqual([
        "New update",
      ]);
      expect(await send(conversationId, donorToken, { message: "Thanks!" })).toHaveProperty(
        "status",
        201,
      );
      expect((await history(conversationId, donorToken)).map((m: any) => m.message)).toEqual([
        "New update",
        "Thanks!",
      ]);
      expect((await history(conversationId, ngo1Token)).map((m: any) => m.message)).toEqual([
        "First message",
        "Reply from NGO",
        "New update",
        "Thanks!",
      ]);
    });

    it("shows an empty chat when the deleter reopens it from the donation", async () => {
      await hide(conversationId, donorToken);

      const reopened = await conversationFor(donationId, donorToken);
      expect(reopened.body.data._id).toBe(conversationId);
      expect(reopened.body.data.lastMessage).toBeNull();
      expect(reopened.body.data.lastMessageAt).toBeNull();
      expect(await history(conversationId, donorToken)).toEqual([]);

      // The NGO's preview is unchanged
      const ngoView = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}`)
        .set(auth(ngo1Token));
      expect(ngoView.body.data.lastMessage).toBe("Reply from NGO");
    });

    it("persists the cleared history across sessions", async () => {
      await hide(conversationId, ngo1Token);
      await send(conversationId, donorToken, { message: "After the delete" });

      const stored = await Conversation.findById(conversationId);
      expect(stored!.ngoClearedAt).toBeInstanceOf(Date);
      expect(stored!.donorClearedAt).toBeNull();

      // A brand-new token (fresh login) gets the same view
      const freshNgoToken = sign(ngo1Id, "ngo");
      expect((await history(conversationId, freshNgoToken)).map((m: any) => m.message)).toEqual([
        "After the delete",
      ]);
      const listed = (
        await request(app).get("/api/v1/chat/conversations").set(auth(freshNgoToken))
      ).body.data.find((c: any) => c._id === conversationId);
      expect(listed.lastMessage).toBe("After the delete");
      expect(listed.unreadCount).toBe(1);
    });

    it("does not count or mark deleted messages as read", async () => {
      const unreadBefore = await Message.countDocuments({
        conversationId,
        senderId: ngo1Id,
        readBy: { $ne: donorId },
      });
      expect(unreadBefore).toBe(1);

      await hide(conversationId, donorToken);
      await send(conversationId, ngo1Token, { message: "Fresh message" });

      const summary = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}`)
        .set(auth(donorToken));
      expect(summary.body.data.unreadCount).toBe(1);

      const read = await request(app)
        .put(`/api/v1/chat/conversations/${conversationId}/read`)
        .set(auth(donorToken));
      expect(read.body.data.markedCount).toBe(1);

      // The NGO's pre-delete message never gets a false read receipt
      const old = await Message.findOne({ conversationId, message: "Reply from NGO" });
      expect(old!.readBy.map(String)).not.toContain(donorId);
    });

    it("deletes again from the latest point", async () => {
      await hide(conversationId, donorToken);
      await send(conversationId, ngo1Token, { message: "Round two" });
      expect((await history(conversationId, donorToken)).map((m: any) => m.message)).toEqual([
        "Round two",
      ]);

      await hide(conversationId, donorToken);
      expect(await history(conversationId, donorToken)).toEqual([]);
      expect(await history(conversationId, ngo1Token)).toHaveLength(3);
    });

    it("restores the chat when the user opens it from the donation", async () => {
      await hide(conversationId, donorToken);

      const reopened = await conversationFor(donationId, donorToken);

      expect(reopened.body.data._id).toBe(conversationId);
      expect(await listIds(donorToken)).toContain(conversationId);
    });

    it("keeps a hidden chat readable by id for the user who hid it", async () => {
      await hide(conversationId, ngo1Token);

      const summary = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}`)
        .set(auth(ngo1Token));
      expect(summary.status).toBe(200);
    });

    it("rejects unrelated users and never hides for the other participant", async () => {
      for (const token of [otherDonorToken, ngo2Token]) {
        expect((await hide(conversationId, token)).status).toBe(404);
      }
      expect((await hide(conversationId, adminToken)).status).toBe(403);
      expect((await request(app).delete(`/api/v1/chat/conversations/${conversationId}`)).status).toBe(
        401,
      );
      expect((await hide("not-an-id", donorToken)).status).toBe(404);

      // A forged target in the body is ignored: only the caller is hidden
      await hide(conversationId, donorToken, { userId: ngo1Id, hiddenFor: [ngo1Id] });
      const stored = await Conversation.findById(conversationId);
      expect(stored!.hiddenFor.map(String)).toEqual([donorId]);
      expect(await listIds(ngo1Token)).toContain(conversationId);
    });

    it("hides over Socket.IO and syncs the user's other tabs", async () => {
      const tabA = await connect(donorToken);
      const tabB = await connect(donorToken);
      const ngo = await connect(ngo1Token);
      let ngoNotified = false;
      ngo.on("conversation:hidden", () => (ngoNotified = true));

      const synced = waitFor(tabB, "conversation:hidden", (e: any) => e.conversationId === conversationId);
      const ack = await emitAck(tabA, "conversation:hide", { conversationId });

      expect(ack.ok).toBe(true);
      expect((await synced).conversationId).toBe(conversationId);
      expect(ngoNotified).toBe(false);
      expect(await listIds(donorToken)).not.toContain(conversationId);

      // Outsiders get a 404 over sockets too
      const outsider = await connect(ngo2Token);
      expect(await emitAck(outsider, "conversation:hide", { conversationId })).toMatchObject({
        ok: false,
        status: 404,
      });
    });

    it("does not push inbox updates to a user who hid the chat until a message arrives", async () => {
      await hide(conversationId, donorToken);
      const donor = await connect(donorToken);
      let gotUpdate = false;
      donor.on("conversation:updated", (e: any) => {
        if (e._id === conversationId) gotUpdate = true;
      });

      // Status change (pickup) notifies participants — but not the hider's inbox
      await request(app).patch(`/api/v1/donation/ngo/${donationId}/pickup`).set(auth(ngo1Token));
      await new Promise((r) => setTimeout(r, 300));
      expect(gotUpdate).toBe(false);

      // A new message un-hides and the update arrives
      const update = waitFor(donor, "conversation:updated", (e: any) => e._id === conversationId);
      await send(conversationId, ngo1Token, { message: "Picked up, thanks!" });
      expect((await update).lastMessage).toBe("Picked up, thanks!");
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Participant profile", () => {
    const profileOf = (id: string, token: string) =>
      request(app).get(`/api/v1/chat/conversations/${id}/profile`).set(auth(token));

    it("lists only the donations shared by that donor and NGO", async () => {
      const ngoA = await createFreshNgo();
      const ngoB = await createFreshNgo();
      const a1 = await createApprovedDonation("A one");
      const a2 = await createApprovedDonation("A two");
      const b1 = await createApprovedDonation("B one");
      await claim(a1._id.toString(), ngoA.token);
      await claim(a2._id.toString(), ngoA.token);
      await claim(b1._id.toString(), ngoB.token);
      await request(app).patch(`/api/v1/donation/ngo/${a1._id}/pickup`).set(auth(ngoA.token));
      await request(app).patch(`/api/v1/donation/ngo/${a1._id}/complete`).set(auth(ngoA.token));

      const chatA = (await conversationFor(a1._id.toString(), donorToken)).body.data._id;
      const chatB = (await conversationFor(b1._id.toString(), donorToken)).body.data._id;

      // Donor looking at NGO A
      const donorView = await profileOf(chatA, donorToken);
      expect(donorView.status).toBe(200);
      expect(donorView.body.data.participant).toMatchObject({
        _id: ngoA.id,
        role: "ngo",
        isVerified: true,
        contactPerson: expect.any(String),
      });
      expect(donorView.body.data.donations.map((d: any) => d.title).sort()).toEqual([
        "A one",
        "A two",
      ]);
      expect(donorView.body.data.counts).toEqual({ claimed: 1, pickedUp: 0, completed: 1 });

      // NGO B's chat with the same donor shows only B's donation
      const otherChat = await profileOf(chatB, donorToken);
      expect(otherChat.body.data.donations.map((d: any) => d.title)).toEqual(["B one"]);

      // NGO A looking at the donor sees the same shared donations
      const ngoView = await profileOf(chatA, ngoA.token);
      expect(ngoView.body.data.participant).toMatchObject({
        _id: donorId,
        role: "donor",
        name: "Chat donor",
        phoneNumber: "9800000000",
      });
      expect(ngoView.body.data.donations).toHaveLength(2);
      expect(JSON.stringify(ngoView.body.data)).not.toMatch(/password|resetCode|rewardPoints/);
    });

    it("hides contact details once nothing is shared, and rejects outsiders", async () => {
      const ngo = await createFreshNgo();
      const donation = await createApprovedDonation("Short lived");
      await claim(donation._id.toString(), ngo.token);
      const chat = (await conversationFor(donation._id.toString(), donorToken)).body.data._id;
      expect((await profileOf(chat, ngo.token)).body.data.participant.email).toBeDefined();

      await request(app).patch(`/api/v1/donation/ngo/${donation._id}/release`).set(auth(ngo.token));
      const after = await profileOf(chat, ngo.token);
      expect(after.body.data.donations).toEqual([]);
      expect(after.body.data.participant.email).toBeUndefined();
      expect(after.body.data.participant.phoneNumber).toBeUndefined();

      expect((await profileOf(chat, ngo2Token)).status).toBe(404);
      expect((await profileOf(chat, otherDonorToken)).status).toBe(404);
      expect((await profileOf(chat, adminToken)).status).toBe(403);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Migration to one conversation per pair", () => {
    afterAll(async () => {
      await Conversation.syncIndexes();
    });

    it("merges a pair's old per-claim conversations into one", async () => {
      const ngo = await createFreshNgo();
      const older = await createApprovedDonation("Old Claim");
      const newer = await createApprovedDonation("New Claim");
      await Donation.updateOne(
        { _id: newer._id },
        { status: "Claimed", claimedByNgoId: ngo.id, claimedAt: new Date() },
      );

      // Recreate the old layout: duplicates are only possible without the pair index
      await Conversation.collection.dropIndex("donorId_1_ngoId_1");
      const base = { donorId, ngoId: ngo.id, status: "closed" };
      const [a, b] = await Conversation.create([
        {
          ...base,
          donationId: older._id,
          donationTitle: "Old Claim",
          lastMessage: "old",
          lastMessageAt: new Date(Date.now() - 60_000),
          lastActivityAt: new Date(Date.now() - 60_000),
          hiddenFor: [donorId],
        },
        {
          ...base,
          donationId: newer._id,
          donationTitle: "New Claim",
          status: "active",
          lastMessage: "new",
          lastMessageAt: new Date(),
          lastActivityAt: new Date(),
        },
      ]);
      await Message.create([
        { conversationId: a._id, senderId: donorId, senderRole: "donor", message: "old", readBy: [donorId], createdAt: new Date(Date.now() - 60_000) },
        { conversationId: b._id, senderId: ngo.id, senderRole: "ngo", message: "new", readBy: [ngo.id] },
      ]);

      await migrateConversationsToPairs();

      const remaining = await Conversation.find({ donorId, ngoId: ngo.id });
      expect(remaining).toHaveLength(1);
      expect(remaining[0]._id.toString()).toBe(b._id.toString());
      expect(remaining[0].status).toBe("active");
      expect(remaining[0].lastMessage).toBe("new");
      // Hidden in only one of the merged chats → visible
      expect(remaining[0].hiddenFor).toHaveLength(0);

      const history = await request(app)
        .get(`/api/v1/chat/conversations/${b._id}/messages`)
        .set(auth(donorToken));
      expect(history.body.data.messages.map((m: any) => m.message)).toEqual(["old", "new"]);

      // The pair index is back, so duplicates are rejected again
      const indexes = await Conversation.collection.indexes();
      expect(indexes.find((i) => i.name === "donorId_1_ngoId_1")?.unique).toBe(true);

      // Running again is a no-op
      await migrateConversationsToPairs();
      expect(await Conversation.countDocuments({ donorId, ngoId: ngo.id })).toBe(1);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Socket.IO real-time delivery", () => {
    let conversationId: string;

    beforeAll(async () => {
      const donation = await createApprovedDonation("Socket Donation");
      await claim(donation._id.toString(), ngo1Token);
      conversationId = (await conversationFor(donation._id.toString(), donorToken)).body.data._id;
    });

    it("rejects connections without a valid, unexpired donor/NGO token", async () => {
      await expect(connect("garbage")).rejects.toThrow("Invalid token");
      await expect(connect(adminToken)).rejects.toThrow(/only available to donors and NGOs/);

      const expired = jwt.sign(
        { id: donorId, role: "donor", exp: Math.floor(Date.now() / 1000) - 60 },
        SECRET_KEY,
      );
      await expect(connect(expired)).rejects.toThrow("Token expired");
    });

    it("only lets participants join the conversation room", async () => {
      const donor = await connect(donorToken);
      const outsider = await connect(ngo2Token);

      expect(await emitAck(donor, "conversation:join", { conversationId })).toMatchObject({
        ok: true,
      });
      expect(await emitAck(outsider, "conversation:join", { conversationId })).toMatchObject({
        ok: false,
        status: 404,
      });
      expect(
        await emitAck(donor, "conversation:join", { conversationId: "nope" }),
      ).toMatchObject({ ok: false, status: 400 });
    });

    it("delivers socket-sent messages instantly and acknowledges the saved message", async () => {
      const donor = await connect(donorToken);
      const ngo = await connect(ngo1Token);
      const outsider = await connect(ngo2Token);
      await emitAck(donor, "conversation:join", { conversationId });
      await emitAck(ngo, "conversation:join", { conversationId });

      let outsiderGotMessage = false;
      outsider.on("message:new", () => (outsiderGotMessage = true));

      const incoming = waitFor(donor, "message:new", (e: any) => e.message.message === "Live hello");
      const unread = waitFor(donor, "unread:count", (e: any) => e.total > 0);
      const listUpdate = waitFor(donor, "conversation:updated", (e: any) => e._id === conversationId);

      const ack = await emitAck(ngo, "message:send", {
        conversationId,
        message: "Live hello",
        clientMessageId: "socket-0001-abcd",
      });

      expect(ack.ok).toBe(true);
      expect(ack.data._id).toBeDefined();
      expect(ack.data.senderId).toBe(ngo1Id); // taken from the token, never the client

      const event = await incoming;
      expect(event.message._id).toBe(ack.data._id);
      expect((await unread).total).toBeGreaterThan(0);
      expect((await listUpdate).lastMessage).toBe("Live hello");
      expect(outsiderGotMessage).toBe(false);
      expect(await Message.countDocuments({ _id: ack.data._id })).toBe(1);
    });

    it("does not duplicate a message re-sent after a reconnect", async () => {
      const payload = {
        conversationId,
        message: "Sent before the drop",
        clientMessageId: "reconnect-0001-abcd",
      };

      const first = await connect(ngo1Token);
      const ack1 = await emitAck(first, "message:send", payload);
      first.disconnect();

      const second = await connect(ngo1Token);
      const ack2 = await emitAck(second, "message:send", payload);

      expect(ack1.ok && ack2.ok).toBe(true);
      expect(ack2.data._id).toBe(ack1.data._id);
      expect(await Message.countDocuments({ clientMessageId: "reconnect-0001-abcd" })).toBe(1);
    });

    it("pushes REST-sent messages to sockets in the room", async () => {
      const ngo = await connect(ngo1Token);
      await emitAck(ngo, "conversation:join", { conversationId });

      const incoming = waitFor(ngo, "message:new", (e: any) => e.message.message === "Via REST");
      await send(conversationId, donorToken, { message: "Via REST" });

      expect((await incoming).conversationId).toBe(conversationId);
    });

    it("validates socket payloads and refuses impersonation fields", async () => {
      const donor = await connect(donorToken);

      expect(
        await emitAck(donor, "message:send", { conversationId, message: "   " }),
      ).toMatchObject({ ok: false, status: 400 });

      // Extra fields such as senderId are stripped; identity comes from the token
      const ack = await emitAck(donor, "message:send", {
        conversationId,
        message: "Who am I?",
        senderId: ngo1Id,
        senderRole: "ngo",
      });
      expect(ack.data.senderId).toBe(donorId);
      expect(ack.data.senderRole).toBe("donor");
    });

    it("sends read receipts to the other participant", async () => {
      const donor = await connect(donorToken);
      const ngo = await connect(ngo1Token);
      await emitAck(ngo, "conversation:join", { conversationId });
      await send(conversationId, ngo1Token, { message: "Please confirm" });

      const receipt = waitFor(ngo, "message:read", (e: any) => e.readerId === donorId);
      const ack = await emitAck(donor, "message:read", { conversationId });

      expect(ack.ok).toBe(true);
      expect(ack.data.markedCount).toBeGreaterThan(0);
      expect((await receipt).conversationId).toBe(conversationId);

      const summary = await request(app)
        .get(`/api/v1/chat/conversations/${conversationId}`)
        .set(auth(donorToken));
      expect(summary.body.data.unreadCount).toBe(0);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe("Audio/video calls (signalling)", () => {
    let ngo: { id: string; token: string };
    let conversationId: string;

    // A fresh NGO with an in-progress claim, so the pair can call
    const setupPair = async () => {
      ngo = await createFreshNgo();
      const donation = await createApprovedDonation("Call Me Donation");
      await claim(donation._id.toString(), ngo.token);
      conversationId = (await conversationFor(donation._id.toString(), donorToken)).body.data._id;
    };

    const noEvent = (socket: ClientSocket, event: string, ms = 300) =>
      new Promise<boolean>((resolve) => {
        let fired = false;
        const handler = () => (fired = true);
        socket.on(event, handler);
        setTimeout(() => {
          socket.off(event, handler);
          resolve(!fired);
        }, ms);
      });

    beforeEach(async () => {
      await setupPair();
    });

    afterEach(() => {
      callService.reset();
      callService.ringTimeoutMs = 30_000;
      resetCallLimiters();
    });

    it("runs a full call: ring, answer in one tab, relay signalling, hang up", async () => {
      const donor = await connect(donorToken);
      const ngoTabA = await connect(ngo.token);
      const ngoTabB = await connect(ngo.token);

      const ringA = waitFor(ngoTabA, "call:incoming");
      const ringB = waitFor(ngoTabB, "call:incoming");
      const start = await emitAck(donor, "call:start", { conversationId, media: "video" });

      expect(start.ok).toBe(true);
      expect(start.data.calleeOnline).toBe(true);
      expect(start.data.iceServers[0].urls).toEqual(expect.arrayContaining([expect.stringMatching(/^stun:/)]));
      const { callId } = start.data;

      const incoming = await ringA;
      expect(incoming).toMatchObject({ callId, conversationId, media: "video" });
      expect(incoming.from).toMatchObject({ _id: donorId, role: "donor", name: "Chat donor" });
      expect((await ringB).callId).toBe(callId);

      // Answer in tab A: the caller hears about it, tab B stops ringing
      const accepted = waitFor(donor, "call:accepted");
      const tabBStops = waitFor(ngoTabB, "call:ended");
      const accept = await emitAck(ngoTabA, "call:accept", { callId });
      expect(accept.ok).toBe(true);
      expect(accept.data.iceServers.length).toBeGreaterThan(0);
      expect((await accepted).callId).toBe(callId);
      expect((await tabBStops).reason).toBe("answered_elsewhere");

      // Offer / answer / candidates go only between the two connections
      const offerAtA = waitFor(ngoTabA, "call:signal");
      const tabBQuiet = noEvent(ngoTabB, "call:signal");
      expect(
        (await emitAck(donor, "call:signal", { callId, signal: { type: "offer", sdp: "v=0 offer" } })).ok,
      ).toBe(true);
      expect((await offerAtA).signal).toEqual({ type: "offer", sdp: "v=0 offer" });
      expect(await tabBQuiet).toBe(true);

      const answerAtDonor = waitFor(donor, "call:signal");
      await emitAck(ngoTabA, "call:signal", { callId, signal: { type: "answer", sdp: "v=0 answer" } });
      expect((await answerAtDonor).signal.type).toBe("answer");

      const candidate = { candidate: "candidate:1 1 udp 2122260223 10.0.0.2 5000 typ host", sdpMid: "0", sdpMLineIndex: 0 };
      const candidateAtA = waitFor(ngoTabA, "call:signal");
      await emitAck(donor, "call:signal", { callId, signal: { type: "candidate", candidate } });
      expect((await candidateAtA).signal.candidate).toEqual(candidate);

      const stateAtDonor = waitFor(donor, "call:signal");
      await emitAck(ngoTabA, "call:signal", { callId, signal: { type: "state", micOn: false, camOn: true } });
      expect((await stateAtDonor).signal).toEqual({ type: "state", micOn: false, camOn: true });

      // Fire-and-forget signals (no ack callback) are relayed too
      const noAckAtA = waitFor(ngoTabA, "call:signal");
      donor.emit("call:signal", { callId, signal: { type: "candidate", candidate } });
      expect((await noAckAtA).signal.type).toBe("candidate");

      // The tab that didn't answer can't inject signalling
      expect(
        await emitAck(ngoTabB, "call:signal", { callId, signal: { type: "offer", sdp: "x" } }),
      ).toMatchObject({ ok: false, status: 403 });

      // Hang up
      const endedAtA = waitFor(ngoTabA, "call:ended");
      expect((await emitAck(donor, "call:end", { callId })).ok).toBe(true);
      expect((await endedAtA).reason).toBe("ended");
      expect(callService.isInCall(donorId)).toBe(false);
      expect(callService.isInCall(ngo.id)).toBe(false);
      expect(
        await emitAck(donor, "call:signal", { callId, signal: { type: "offer", sdp: "x" } }),
      ).toMatchObject({ ok: false, status: 404 });
    });

    it("tells the caller when the call is declined, and stops every ringing tab", async () => {
      const ngoSocket = await connect(ngo.token);
      const ngoOther = await connect(ngo.token);
      const donor = await connect(donorToken);

      const ring = waitFor(ngoSocket, "call:incoming");
      const { data } = await emitAck(donor, "call:start", {
        conversationId,
        media: "audio",
      });
      await ring;

      const rejected = waitFor(donor, "call:rejected");
      const otherStops = waitFor(ngoOther, "call:ended");
      expect((await emitAck(ngoSocket, "call:reject", { callId: data.callId })).ok).toBe(true);
      expect((await rejected).callId).toBe(data.callId);
      expect((await otherStops).reason).toBe("rejected_elsewhere");
      expect(callService.isInCall(donorId)).toBe(false);
    });

    it("marks an unanswered call as missed for both sides after the timeout", async () => {
      callService.ringTimeoutMs = 300;
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);

      const callerMissed = waitFor(donor, "call:missed");
      const calleeMissed = waitFor(ngoSocket, "call:missed");
      const { data } = await emitAck(donor, "call:start", { conversationId, media: "video" });

      expect((await callerMissed).callId).toBe(data.callId);
      expect((await calleeMissed).callId).toBe(data.callId);
      expect(await emitAck(ngoSocket, "call:accept", { callId: data.callId })).toMatchObject({
        ok: false,
        status: 404,
      });
    });

    it("rings a callee who comes online mid-ring, and lets the caller cancel", async () => {
      const donor = await connect(donorToken);
      const { data } = await emitAck(donor, "call:start", { conversationId, media: "audio" });
      expect(data.calleeOnline).toBe(false);

      // The callee's page finishes loading while it rings: it rings there
      // too, and the caller switches to "ringing"
      const nowRinging = waitFor(donor, "call:ringing");
      const ngoSocket = await connect(ngo.token);
      const lateRing = waitFor(ngoSocket, "call:incoming");
      expect((await emitAck(ngoSocket, "call:sync", {})).ok).toBe(true);
      const late = await lateRing;
      expect(late).toMatchObject({ callId: data.callId, media: "audio" });
      expect(late.from.name).toBe("Chat donor");
      expect((await nowRinging).callId).toBe(data.callId);

      // Caller hangs up → the callee is told it was cancelled
      const cancelled = waitFor(ngoSocket, "call:ended");
      await emitAck(donor, "call:end", { callId: data.callId });
      expect((await cancelled).reason).toBe("cancelled");
    });

    it("refuses a second call while either side is busy", async () => {
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);
      const first = await emitAck(donor, "call:start", { conversationId, media: "audio" });
      expect(first.ok).toBe(true);

      // Same caller again
      expect(await emitAck(donor, "call:start", { conversationId, media: "audio" })).toMatchObject({
        ok: false,
        status: 409,
      });
      // The NGO calling back at the same time
      expect(await emitAck(ngoSocket, "call:start", { conversationId, media: "video" })).toMatchObject({
        ok: false,
        status: 409,
      });
      // Another NGO calling the busy donor
      const other = await createFreshNgo();
      const donation = await createApprovedDonation("Second line");
      await claim(donation._id.toString(), other.token);
      const otherChat = (await conversationFor(donation._id.toString(), other.token)).body.data._id;
      const otherSocket = await connect(other.token);
      expect(
        await emitAck(otherSocket, "call:start", { conversationId: otherChat, media: "audio" }),
      ).toMatchObject({ ok: false, status: 409, error: "They are on another call" });
    });

    it("ends the call for the other side when a participant disconnects", async () => {
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);
      const ring = waitFor(ngoSocket, "call:incoming");
      const { data } = await emitAck(donor, "call:start", { conversationId, media: "video" });
      await ring;
      await emitAck(ngoSocket, "call:accept", { callId: data.callId });

      const dropped = waitFor(donor, "call:ended");
      ngoSocket.disconnect();
      expect((await dropped).reason).toBe("disconnected");
      expect(callService.isInCall(donorId)).toBe(false);
    });

    it("stops the ringing when the caller disconnects before an answer", async () => {
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);
      const ring = waitFor(ngoSocket, "call:incoming");
      await emitAck(donor, "call:start", { conversationId, media: "audio" });
      await ring;

      const stopped = waitFor(ngoSocket, "call:ended");
      donor.disconnect();
      expect((await stopped).reason).toBe("disconnected");
    });

    it("only allows participants, verified NGOs and open conversations", async () => {
      const donor = await connect(donorToken);

      // Not a participant
      for (const token of [otherDonorToken, ngo2Token]) {
        const outsider = await connect(token);
        expect(await emitAck(outsider, "call:start", { conversationId, media: "audio" })).toMatchObject({
          ok: false,
          status: 404,
        });
      }

      // Bad payloads
      expect(await emitAck(donor, "call:start", { conversationId, media: "screen" })).toMatchObject({
        ok: false,
        status: 400,
      });
      expect(await emitAck(donor, "call:accept", { callId: "not-a-uuid" })).toMatchObject({
        ok: false,
        status: 400,
      });

      // Signalling before an answer, or answering your own call
      const { data } = await emitAck(donor, "call:start", { conversationId, media: "audio" });
      expect(
        await emitAck(donor, "call:signal", { callId: data.callId, signal: { type: "offer", sdp: "x" } }),
      ).toMatchObject({ ok: false, status: 409 });
      expect(await emitAck(donor, "call:accept", { callId: data.callId })).toMatchObject({
        ok: false,
        status: 403,
      });
      await emitAck(donor, "call:end", { callId: data.callId });

      // NGO loses verification
      await NGO.updateOne({ _id: ngo.id }, { isVerified: false });
      expect(await emitAck(donor, "call:start", { conversationId, media: "audio" })).toMatchObject({
        ok: false,
        status: 403,
      });
      await NGO.updateOne({ _id: ngo.id }, { isVerified: true });

      // Closed conversation (donation released)
      await Conversation.updateOne({ _id: conversationId }, { status: "closed" });
      await Donation.updateMany({ claimedByNgoId: ngo.id }, { status: "Available", $unset: { claimedByNgoId: "" } });
      expect(await emitAck(donor, "call:start", { conversationId, media: "audio" })).toMatchObject({
        ok: false,
        status: 403,
      });
    });

    // ── Call history in the chat
    const historyOf = async (token: string) =>
      (
        await request(app)
          .get(`/api/v1/chat/conversations/${conversationId}/messages`)
          .set(auth(token))
      ).body.data.messages;
    const summaryOf = async (token: string) =>
      (await request(app).get(`/api/v1/chat/conversations/${conversationId}`).set(auth(token))).body.data;
    const unreadOf = async (token: string) =>
      (await request(app).get("/api/v1/chat/unread-count").set(auth(token))).body.data.count;
    // The call log is written right after the call ends
    const waitForLog = async (token: string, count = 1) => {
      for (let i = 0; i < 40; i++) {
        const calls = (await historyOf(token)).filter((m: any) => m.type === "call");
        if (calls.length >= count) return calls;
        await new Promise((r) => setTimeout(r, 50));
      }
      throw new Error("call log was not written");
    };

    it("logs a missed call that stays unread for an offline callee", async () => {
      callService.ringTimeoutMs = 200;
      const donor = await connect(donorToken);
      const ngoBefore = await unreadOf(ngo.token);

      // The NGO is offline the whole time
      const missed = waitFor(donor, "call:missed");
      await emitAck(donor, "call:start", { conversationId, media: "video" });
      await missed;

      const [log] = await waitForLog(ngo.token);
      expect(log).toMatchObject({
        type: "call",
        senderId: donorId,
        senderRole: "donor",
        message: "Missed video call",
        call: { media: "video", outcome: "missed", durationSec: 0 },
      });

      // When they come back: unread badge, unread in the chat list, preview
      expect(await unreadOf(ngo.token)).toBe(ngoBefore + 1);
      const ngoSummary = await summaryOf(ngo.token);
      expect(ngoSummary.unreadCount).toBe(1);
      expect(ngoSummary.lastMessageCall).toEqual({ media: "video", outcome: "missed", durationSec: 0 });
      expect(ngoSummary.lastMessageFromMe).toBe(false);
      // The caller sees the same entry as their own, already read
      const donorSummary = await summaryOf(donorToken);
      expect(donorSummary.lastMessageFromMe).toBe(true);
      expect(donorSummary.unreadCount).toBe(0);

      // Opening the chat clears it like any message
      await request(app).put(`/api/v1/chat/conversations/${conversationId}/read`).set(auth(ngo.token));
      expect(await unreadOf(ngo.token)).toBe(ngoBefore);
    });

    it("logs a cancelled call as missed, and pushes it to an open chat live", async () => {
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);
      await emitAck(ngoSocket, "conversation:join", { conversationId });

      const ring = waitFor(ngoSocket, "call:incoming");
      const { data } = await emitAck(donor, "call:start", { conversationId, media: "audio" });
      await ring;

      const live = waitFor(ngoSocket, "message:new", (e: any) => e.message.type === "call");
      const inbox = waitFor(ngoSocket, "conversation:updated", (c: any) => c.lastMessageCall?.outcome === "missed");
      await emitAck(donor, "call:end", { callId: data.callId });

      expect((await live).message.call).toEqual({ media: "audio", outcome: "missed", durationSec: 0 });
      expect((await inbox).unreadCount).toBe(1);
    });

    it("logs a completed call with its duration, read by both", async () => {
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);
      const ring = waitFor(ngoSocket, "call:incoming");
      const { data } = await emitAck(donor, "call:start", { conversationId, media: "video" });
      await ring;
      await emitAck(ngoSocket, "call:accept", { callId: data.callId });
      await new Promise((r) => setTimeout(r, 1100));
      await emitAck(ngoSocket, "call:end", { callId: data.callId });

      const [log] = await waitForLog(donorToken);
      expect(log.call.outcome).toBe("completed");
      expect(log.call.durationSec).toBeGreaterThanOrEqual(1);
      // Logged as the caller's entry even though the callee hung up
      expect(log.senderId).toBe(donorId);
      expect(log.readBy.sort()).toEqual([donorId, ngo.id].sort());
      expect((await summaryOf(ngo.token)).unreadCount).toBe(0);
    });

    it("logs a declined call, read by both", async () => {
      const donor = await connect(donorToken);
      const ngoSocket = await connect(ngo.token);
      const ring = waitFor(ngoSocket, "call:incoming");
      const { data } = await emitAck(donor, "call:start", {
        conversationId,
        media: "audio",
      });
      await ring;
      await emitAck(ngoSocket, "call:reject", { callId: data.callId });

      const [log] = await waitForLog(ngo.token);
      expect(log).toMatchObject({ message: "Declined voice call", call: { outcome: "declined" } });
      expect((await summaryOf(ngo.token)).unreadCount).toBe(0);
    });

    it("brings a deleted chat back for the callee with only the call in it", async () => {
      callService.ringTimeoutMs = 200;
      await request(app).put(`/api/v1/chat/conversations/${conversationId}/read`).set(auth(ngo.token));
      // The NGO deletes the chat (history cleared for them only)
      await request(app).delete(`/api/v1/chat/conversations/${conversationId}`).set(auth(ngo.token));

      const donor = await connect(donorToken);
      const missed = waitFor(donor, "call:missed");
      await emitAck(donor, "call:start", { conversationId, media: "audio" });
      await missed;
      await waitForLog(ngo.token);

      const list = (await request(app).get("/api/v1/chat/conversations").set(auth(ngo.token))).body.data;
      expect(list.map((c: any) => c._id)).toContain(conversationId);
      const history = await historyOf(ngo.token);
      expect(history).toHaveLength(1);
      expect(history[0].call.outcome).toBe("missed");
    });

    it("hands out short-lived TURN credentials when a shared secret is configured", () => {
      const servers = buildIceServers(donorId, {
        stunUrls: ["stun:stun.example.com:3478"],
        turnUrls: ["turn:turn.example.com:3478"],
        turnSecret: "s3cret",
        turnTtlSeconds: 600,
        turnUsername: "",
        turnCredential: "",
      });

      expect(servers).toHaveLength(2);
      const turn = servers[1];
      const [expiry, user] = String(turn.username).split(":");
      expect(user).toBe(donorId);
      expect(Number(expiry)).toBeGreaterThan(Date.now() / 1000);
      expect(turn.credential).toBe(
        require("crypto").createHmac("sha1", "s3cret").update(turn.username).digest("base64"),
      );

      // Without TURN configured only STUN is offered
      expect(
        buildIceServers(donorId, {
          stunUrls: ["stun:stun.example.com:3478"],
          turnUrls: [],
          turnSecret: "",
          turnTtlSeconds: 600,
          turnUsername: "",
          turnCredential: "",
        }),
      ).toEqual([{ urls: ["stun:stun.example.com:3478"] }]);
    });
  });
});
