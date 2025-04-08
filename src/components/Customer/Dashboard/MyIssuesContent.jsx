import React from 'react'
import IssueItem from './IssueItem';

function MyIssuesContent() {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">My Assigned Issues</h2>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option>All Issues</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Under Review</option>
              <option>Resolved</option>
            </select>
            <button className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2 text-sm">
              Add New Issue
            </button>
          </div>
        </div>
        
        <div className="space-y-4">
          <IssueItem
            title="Login authentication failing for some users" 
            id="ISS-1204"
            status="Open"
            priority="High"
            assignee="Alex Johnson"
            created="2 hours ago"
          />
          <IssueItem 
            title="API rate limit handling improvement" 
            id="ISS-1195"
            status="In Progress"
            priority="High"
            assignee="Alex Johnson"
            dueDate="Today"
          />
          <IssueItem 
            title="Search functionality not returning accurate results" 
            id="ISS-1187"
            status="Open"
            priority="High"
            assignee="Alex Johnson"
            dueDate="Apr 11"
          />
          <IssueItem 
            title="Form validation error messages not showing" 
            id="ISS-1201"
            status="Resolved"
            priority="Low"
            assignee="Alex Johnson"
            created="2 days ago"
          />
        </div>
      </div>
    );
  }
  

export default MyIssuesContent
