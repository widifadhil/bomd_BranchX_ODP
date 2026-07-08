const fs = require('fs');
const content = fs.readFileSync('D:/ODP Mandiri/BranchX/antigravity-BKIP/bomd/src/data/opportunities.js', 'utf8');
const codeToEval = content.replace('export const initialOpportunities = ', '').replace(/;\s*$/, '');
const data = eval(codeToEval);

console.log('Final Data Verification:');
data.forEach((opp, i) => {
  console.log(`${i+1}. ID: ${opp.id}`);
  console.log(`   Source: ${opp.source}`);
  console.log(`   Business Focus: ${opp.businessFocus && opp.businessFocus.length > 0 ? 'Present (' + opp.businessFocus.join(', ') + ')' : 'Empty/Missing'}`);
  console.log(`   Activity Log: ${opp.activityLog && opp.activityLog.length > 0 ? 'Present (' + opp.activityLog.length + ' entries)' : 'Empty/Missing'}`);
  console.log('');
});
