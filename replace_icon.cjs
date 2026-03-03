const fs = require('fs');
const p = './src/components/StructureStep.tsx';
let txt = fs.readFileSync(p, 'utf8');

const target = `<Icon className="w-6 h-6 text-gray-400 group-hover:text-[#075e54] transition-colors" />
                          <span className="font-bold text-[10px] text-center text-gray-600 leading-tight">{item.label}</span>`;

const replacement = `<div className="relative w-12 h-12 mb-1 flex items-center justify-center">
                            <img src={\`/images/thumbnails/\${item.id}.jpg\`} alt={item.label} className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-110" onError={(e)=>{e.currentTarget.style.display='none'; if(e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.classList.remove('hidden')}} />
                            <Icon className="w-6 h-6 text-gray-400 group-hover:text-[#075e54] transition-colors hidden" />
                          </div>
                          <span className="font-bold text-[10px] text-center text-gray-600 leading-tight">{item.label}</span>`;

txt = txt.replace(target, replacement);
fs.writeFileSync(p, txt);
