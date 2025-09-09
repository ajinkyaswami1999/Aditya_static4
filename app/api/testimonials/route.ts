import { testimonialsApi } from '@/lib/data-manager';
import { NextRequest } from 'next/server';

// Enable caching for GET requests
export const revalidate = 300; // Cache for 5 minutes

export async function GET() {
  try {
    const testimonials = await testimonialsApi.getAll();
    return Response.json(testimonials, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
      }
    });
  } catch (error) {
    console.error('Failed to fetch testimonials:', error);
    return Response.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const testimonialData = await request.json();
    const newTestimonial = await testimonialsApi.create(testimonialData);
    return Response.json(newTestimonial);
  } catch (error) {
    console.error('Failed to create testimonial:', error);
    return Response.json({ error: 'Failed to create testimonial' }, { status: 500 });
  }
}