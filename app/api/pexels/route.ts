import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || 'nature';
  const page = searchParams.get('page') || '1';
  const perPage = searchParams.get('per_page') || '6';

  const apiKey = process.env.PEXELS_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Pexels API key is not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${query}&page=${page}&per_page=${perPage}`,
      {
        headers: {
          Authorization: apiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Pexels API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching from Pexels API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch images from Pexels' },
      { status: 500 }
    );
  }
}