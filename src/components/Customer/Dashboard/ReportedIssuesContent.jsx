import React from 'react'
import IssueItem from './IssueItem';

function ReportedIssuesContent() {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Issues Reported By Me</h2>
        <p className="text-gray-600 mb-4">Track the status of issues you've reported in the system.</p>
        <div className="space-y-4">
          <IssueItem 
            title="Image upload feature not working correctly" 
            id="ISS-1184"
            status="Open"
            priority="Medium"
            assignee="Sarah Williams"
            created="3 days ago"
          />
          <IssueItem
            title="Notification emails not being sent" 
            id="ISS-1176"
            status="In Progress"
            priority="High"
            assignee="Mike Brown"
            created="4 days ago"
          />
        </div>
      </div>
    );
  }
  

export default ReportedIssuesContent
