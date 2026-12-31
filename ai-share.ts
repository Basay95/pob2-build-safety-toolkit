export const MAX_PAYLOAD_BYTES = 128 * 1024;
export type ShareBuild = {className:string;ascendancy:string;level:number;mainSkillIndex:number;skills:{gems?:{nameSpec:string;enabled:boolean}[]}[];config:Record<string,string>};
const clean = (s:string) => typeof s === 'string' && /^[\p{L}\p{M}\d ()'’+\-:.,]{1,100}$/u.test(s) ? s : 'не указано';
const metrics: [string,string][] = [['FullDPS','Полный DPS'], ['TotalDPS','DPS выбранного умения'],['TotalDot','Урон в секунду от состояний'],['Life','Здоровье'],['EnergyShield','Энергощит'],['Mana','Мана'],['Spirit','Дух'],['Armour','Броня'],['Evasion','Уклонение'],['BlockChance','Блок'],['FireResist','Сопротивление огню'],['ColdResist','Сопротивление холоду'],['LightningResist','Сопротивление молнии'],['ChaosResist','Сопротивление хаосу']];
const configs = new Set(['enemyLightningResist','enemyColdResist','enemyFireResist','enemyChaosResist','enemyPhysicalReduction','enemyLevel','enemyIsBoss','conditionEnemyIgnited','conditionEnemyShocked','conditionEnemyChilled','conditionEnemyFrozen','conditionEnemyPoisoned','conditionEnemyBleeding']);
export function buildSummary(build: ShareBuild, stats: Record<string,number>, selected = build.mainSkillIndex, activeNames?:string[]):string {
 const gems = (activeNames ?? build.skills[selected-1]?.gems?.filter(g=>g.enabled).map(g=>g.nameSpec) ?? []).map(clean).slice(0,12);
 const lines = ['Path of Building 2 Android • расчёт PoB2 0.27.0 / PoE2 1.0', `Класс: ${clean(build.className)}; восхождение: ${clean(build.ascendancy)}; уровень: ${Number.isFinite(build.level)?build.level:'не указан'}`,`Группа навыков: ${selected}; ${gems.join(', ')||'не указано'}`];
 for (const [k,label] of metrics) if(typeof stats[k] === 'number' && Number.isFinite(stats[k])) lines.push(`${label}: ${stats[k]}`);
 const conditions = Object.entries(build.config).filter(([k,v])=>configs.has(k)&&/^(true|false|-?\d+(\.\d+)?)$/.test(v));
 if(conditions.length) lines.push('Параметры расчёта:', ...conditions.map(([k,v])=>`${k}: ${v}`));
 lines.push('Оцени слабые места билда, урон и выживаемость. Указывай только подтверждённые механики и отделяй предположения от фактов. Показатели расчёта зависят от выбранного умения и условий; не придумывай DPS.');
 return lines.join('\n');
}
export function composePayload(summary:string,code:string,includeCode:boolean):string {
 const payload = includeCode ? `${summary}\n\nПолный код PoB2:\n${code}` : summary;
 if(!summary.trim() || (includeCode&&!code.trim())) throw Error('Нет данных билда');
 if(new TextEncoder().encode(payload).length > MAX_PAYLOAD_BYTES) throw Error('Слишком большой объём данных (максимум 128 КиБ).');
 return payload;
}
export type AiResult={requestId:string;ok:boolean;answer?:string;error?:string;model?:string};
export type PobAndroidBridge={shareWithBarbos?:(text:string)=>void;requestAiAnalysis?:(requestId:string,text:string)=>void;getAiAvailability?:()=>string;openUpdater?:()=>void};
export function getBridge():PobAndroidBridge|undefined {return (globalThis as typeof globalThis & {PobAndroid?:PobAndroidBridge}).PobAndroid;}
