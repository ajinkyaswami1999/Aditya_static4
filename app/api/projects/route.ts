import { projectsApi } from '@/lib/data-manager';
import { NextRequest } from 'next/server';

// Enable caching for GET requests
export const revalidate = 60; // Cache for 60 seconds

export async function GET() {
  try {
    const projects = await projectsApi.getAll();
    return Response.json(projects, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300'
      }
    });
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return Response.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const projectData = await request.json();
    const newProject = await projectsApi.create(projectData);
    return Response.json(newProject);
  } catch (error) {
    console.error('Failed to create project:', error);
    return Response.json({ error: 'Failed to create project' }, { status: 500 });
  }
}