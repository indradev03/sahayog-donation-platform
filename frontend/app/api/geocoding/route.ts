import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get('type'); // 'reverse' only now
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  try {
    if (type === 'reverse' && lat && lon) {
      // Try multiple geocoding services with detailed address formatting
      
      // Service 1: OpenStreetMap Nominatim with maximum detail
      try {
        const osmUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=20&addressdetails=1&accept-language=en`;
        console.log('Trying OpenStreetMap API:', osmUrl);
        
        const osmResponse = await fetch(osmUrl, {
          headers: {
            'Accept-Language': 'en',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        });

        if (osmResponse.ok) {
          const osmData = await osmResponse.json();
          console.log('OpenStreetMap response:', osmData);
          
          if (osmData.display_name) {
            // Build more detailed address from components
            const addr = osmData.address || {};
            const detailedAddress = [
              addr.house_number,
              addr.road,
              addr.neighbourhood,
              addr.suburb,
              addr.city || addr.town || addr.village,
              addr.state || addr.province,
              addr.country
            ].filter(Boolean).join(', ');
            
            return NextResponse.json({
              display_name: osmData.display_name,
              address: osmData.address,
              formatted_address: detailedAddress || osmData.display_name
            });
          }
        }
      } catch (osmError) {
        console.error('OpenStreetMap API failed:', osmError);
      }

      // Service 2: BigDataCloud with more detail
      try {
        const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en&verbose=true`;
        console.log('Trying BigDataCloud API:', bdcUrl);
        
        const bdcResponse = await fetch(bdcUrl);
        
        if (bdcResponse.ok) {
          const bdcData = await bdcResponse.json();
          console.log('BigDataCloud response:', bdcData);
          
          // Build more detailed address from BigDataCloud response
          const addressParts = [
            bdcData.streetNumber,
            bdcData.streetName,
            bdcData.locality,
            bdcData.city,
            bdcData.principalSubdivision,
            bdcData.countryName
          ].filter(Boolean);
          
          if (addressParts.length > 0) {
            const formattedAddress = addressParts.join(', ');
            return NextResponse.json({
              display_name: formattedAddress,
              address: bdcData,
              formatted_address: formattedAddress
            });
          }
        }
      } catch (bdcError) {
        console.error('BigDataCloud API failed:', bdcError);
      }

      // Service 3: HERE Geocoding API (free tier available)
      try {
        const hereUrl = `https://reverse.geocoder.ls.hereapi.com/6.2/reversegeocode.json?prox=${lat},${lon}&mode=retrieveAddresses&maxresults=1&gen=9&apiKey=YOUR_HERE_API_KEY`;
        // Note: This requires a HERE API key
        console.log('HERE API would require API key');
      } catch (hereError) {
        console.error('HERE API not configured');
      }

      // If all services fail, return error
      return NextResponse.json(
        { error: 'All geocoding services failed' },
        { status: 500 }
      );
    } else {
      return NextResponse.json(
        { error: 'Invalid parameters' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Geocoding error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch geocoding data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
