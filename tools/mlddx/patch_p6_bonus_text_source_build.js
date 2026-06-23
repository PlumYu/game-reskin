const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const target = path.join(root, 'build', 'wechatgame-mlddx', 'assets', 'main', 'index.js');

const replacements = [
  [
    'void t.setBonusButtonText(H,"五倍领取")',
    'void t.setBonusButtonText(H,"看广告")',
  ],
  [
    'a.setBonusButtonText=function(e,t){var i,o=null==(i=e.getChildByName(e.name+"_Label"))?void 0:i.getComponent(h);o&&(o.string=t);for(var a,r=n(e.children);!(a=r()).done;){var l=a.value;if(l.name.startsWith("VictoryBonusTextStroke_")){var s=l.getComponent(h);s&&(s.string=t)}}}',
    'a.setBonusButtonText=function(e,t){for(var i=e.name+"_Label",o,a=n(e.children);!(o=a()).done;){var r=o.value,l=r.getComponent(h);l&&(r.name===i||r.name.startsWith("VictoryBonusTextStroke_"))&&(l.string=t)}}',
  ],
];

let content = fs.readFileSync(target, 'utf8');
for (const [from, to] of replacements) {
  if (!content.includes(from)) {
    throw new Error(`Expected source build fragment not found: ${from.slice(0, 80)}`);
  }
  content = content.replace(from, to);
}

fs.writeFileSync(target, content);
console.log('patched source build bonus text state');
