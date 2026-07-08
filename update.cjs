const fs = require('fs');

const path = 'src/data/opportunities.js';
let content = fs.readFileSync(path, 'utf-8');

const updatedContent = content.replace(/"assignedRM":\s*"([^"]+)",/g, (match, rm) => {
    const val = Math.floor(Math.random() * (200 - 5 + 1) + 5) * 100000000;
    return `"assignedRM": "${rm}",\n    "estimatedValue": ${val},\n    "coachingNotes": [],`;
});

fs.writeFileSync(path, updatedContent, 'utf-8');
console.log('Updated opportunities.js successfully!');
