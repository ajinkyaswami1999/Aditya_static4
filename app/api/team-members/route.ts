import { teamMembersApi } from '@/lib/data-manager';
import { NextRequest } from 'next/server';

// Enable caching for GET requests
export const revalidate = 300; // Cache for 5 minutes

export async function GET() {
  try {
    console.log('Team members API endpoint called');
    
    // Direct file access to debug the issue
    const fs = require('fs');
    const path = require('path');
    const dataPath = path.join(process.cwd(), 'data', 'website-data.json');
    
    console.log('Checking data file at:', dataPath);
    console.log('File exists:', fs.existsSync(dataPath));
    
    if (fs.existsSync(dataPath)) {
      const rawData = fs.readFileSync(dataPath, 'utf-8');
      const jsonData = JSON.parse(rawData);
      console.log('Raw JSON keys:', Object.keys(jsonData));
      console.log('Team members in file:', jsonData.team_members?.length || 0);
      console.log('Full team members array:', JSON.stringify(jsonData.team_members, null, 2));
      
      // Return the team members directly from file for now
      if (jsonData.team_members && Array.isArray(jsonData.team_members)) {
        console.log('Returning team members directly from file');
        return Response.json(jsonData.team_members, {
          headers: {
            'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
          }
        });
      }
    }
    
    const teamMembers = await teamMembersApi.getAll();
    console.log('Team members loaded:', teamMembers.length);
    console.log('Team members from API:', JSON.stringify(teamMembers, null, 2));
    
    return Response.json(teamMembers, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
      }
    });
  } catch (error) {
    console.error('Failed to fetch team members:', error);
    return Response.json({ error: 'Failed to fetch team members' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const memberData = await request.json();
    const newMember = await teamMembersApi.create(memberData);
    return Response.json(newMember);
  } catch (error) {
    console.error('Failed to create team member:', error);
    return Response.json({ error: 'Failed to create team member' }, { status: 500 });
  }
}