<script setup lang="ts">
import { computed, ref } from 'vue'
import { channels, exampleSource, labels, revision, slipKey, slipModes, vehicleParameters } from './vehicleParameters'
import snapshot from './standard-ev.json'
import VehicleDrawing from './VehicleDrawing.vue'

type Field = {
  name: string, type: string, alias: string, unit: string, line: number,
  description: string, value: boolean | number | number[] | number[][]
}
const records: Record<string, { source: string, fields: Field[] }> = snapshot.records
if (snapshot.revision !== revision) throw new Error('Vehicle record revision mismatch')
const selected = ref(0)
const view = ref(0)
const axle = ref('frontAxle')
const subsystem = computed(() => vehicleParameters[selected.value])
const panel = computed(() => subsystem.value.panels[view.value])
const tireIndex = computed(() => subsystem.value.name === 'Tires' && view.value === 0)
const slip = computed(() => subsystem.value.name === 'Tires' && view.value > 1)
const rows = ref<HTMLElement>()
const prefix = computed(() => subsystem.value.axle ? 'chassis.'+axle.value : '')
function fullPath(key:string) {
  return [prefix.value, key].filter(Boolean).join('.')
}
const groups = computed(() => panel.value.records.map(key => {
  const path = fullPath(key)
  return {path, label:labels[key] || panel.value.name, ...records[path]}
}))
function show(index:number) {
  view.value = index
  rows.value?.scrollTo(0,0)
  rows.value?.closest('dialog')?.scrollTo(0,0)
}
function choose(index:number) {
  selected.value = index
  show(0)
}
function inspect(key:string) {
  show(subsystem.value.panels.findIndex(p => p.records.includes(key)))
}
function count(symbol:string, mode:string) {
  return records[fullPath(slipKey(symbol,mode))].fields.length
}
function format(x:number | boolean) {
  return typeof x === 'boolean' ? String(x) : String(Number(x.toPrecision(10))).replace('-', '−')
}
function matrix(value: Field['value']): value is number[][] {
  return Array.isArray(value) && Array.isArray(value[0])
}
function activeRows(fields:Field[], name:string, size:number) {
  const n = fields.find(f => f.name === name.replace(/Table$/, 'Points'))?.value
  return typeof n === 'number' ? n : size
}
</script>

<template>
  <div class="calibration">
    <aside>
      <VehicleDrawing :mode="0" />
      <strong>Standard EV</strong>
      <span>Full MBD and Lite</span>
      <div class="systems" role="group" aria-label="Parameter groups">
        <button v-for="(system,i) in vehicleParameters" :key="system.name"
          :aria-pressed="selected===i" @click="choose(i)">{{ system.name }}</button>
      </div>
      <select :value="selected" aria-label="Parameter group" @change="choose(($event.target as HTMLSelectElement).selectedIndex)">
        <option v-for="(system,i) in vehicleParameters" :key="system.name" :value="i">{{ system.name }}</option>
      </select>
    </aside>
    <div class="sheet">
      <div class="filters" :key="subsystem.name">
        <select v-if="subsystem.axle" v-model="axle" aria-label="Axle" @change="show(view)">
          <option value="frontAxle">Front axle</option><option value="rearAxle">Rear axle</option>
        </select>
        <select v-if="subsystem.panels.length>1" :value="view" aria-label="Parameter record" @change="show(($event.target as HTMLSelectElement).selectedIndex)">
          <option v-for="(item,i) in subsystem.panels" :key="item.name" :value="i">{{ item.name }}</option>
        </select>
        <button v-if="subsystem.name==='Tires' && view" @click="show(0)">All forces and moments</button>
      </div>
      <div ref="rows" class="records">
        <template v-if="tireIndex">
          <table class="channels" aria-label="Magic Formula 5.2 coefficient records">
            <thead><tr><th>Coefficients</th><th>Pure slip</th><th>Combined slip</th></tr></thead>
            <tbody><tr v-for="[symbol,name] in channels" :key="symbol">
              <th scope="row"><i>{{ symbol[0] }}<sub>{{ symbol[1] }}</sub></i>{{ name }}</th>
              <td v-for="mode in slipModes" :key="mode">
                <button @click="inspect(slipKey(symbol,mode))" :aria-label="name+' '+mode.toLowerCase()+' slip'">
                  <template v-if="count(symbol,mode)">{{ count(symbol,mode) }}<span class="suffix"> coefficients</span></template>
                  <template v-else>None added</template>
                </button>
              </td>
            </tr></tbody>
          </table>
          <button class="relaxation" @click="show(1)">Slip relaxation</button>
          <span class="relax-note">Longitudinal and lateral deformation, low-speed behavior and slip limits</span>
        </template>
        <table class="data" :aria-label="subsystem.name + ' parameters'">
          <thead v-if="groups[0].fields.length"><tr><th>Field</th><th>Base type and shape</th><th>Unit</th><th>Standard EV</th></tr></thead>
          <tbody v-for="group in groups" :key="group.path" :data-record="group.path">
            <tr class="group"><th colspan="4" scope="rowgroup">
              <a :href="exampleSource+group.source">{{ group.label }}</a>
              <code>pVehicle.<wbr>{{ group.path.replaceAll('.', '.\u200b') }}</code>
            </th></tr>
            <tr v-if="!group.fields.length"><td colspan="4" class="empty">
              <template v-if="group.path.endsWith('.mxCombined')">
                The overturning moment uses the combined lateral force and the pure slip coefficients.
                <a :href="exampleSource+'Chassis/Suspension/Tires/MF52/CombinedSlip/MxCombinedEval.mo'">MxCombinedEval</a>
              </template>
              <template v-else>
                In the standard EV, QSY1 and QSY2 are zero. The rolling resistance calculation uses longitudinal slip stiffness and offsets.
                <a :href="exampleSource+'Chassis/Suspension/Tires/MF52/PureSlip/MyPureEval.mo'">MyPureEval</a>
              </template>
              This record has no additional coefficients.
            </td></tr>
            <tr v-for="field in group.fields" :key="field.name" class="field">
              <th scope="row"><a :href="exampleSource+group.source+'#L'+field.line" :title="field.description"><code>{{ field.name }}</code></a></th>
              <td :title="field.alias"><code>{{ field.type }}</code></td>
              <td :title="field.unit ? undefined : 'No unit specified in the record'">{{ field.unit }}</td>
              <td v-if="matrix(field.value)">
                <div v-if="field.name==='inertia'" class="tensor" aria-label="Inertia tensor about the center of mass">
                  <div v-for="(row,i) in field.value" :key="i">
                    <span v-for="(v,j) in row" :key="j">{{ v.toFixed(8).replace('-', '−') }}</span>
                  </div>
                </div>
                <details v-else>
                  <summary>{{ activeRows(group.fields,field.name,field.value.length) }} × {{ field.value[0].length }}</summary>
                  <div class="numbers" v-for="(row,i) in field.value.slice(0,activeRows(group.fields,field.name,field.value.length))" :key="i">
                    <span v-for="(v,j) in row" :key="j">{{ format(v) }}</span>
                  </div>
                </details>
              </td>
              <td v-else-if="Array.isArray(field.value)">{{ '{'+field.value.map(format).join(', ')+'}' }}</td>
              <td v-else>{{ format(field.value) }}<span v-if="slip" class="meaning">{{ field.description }}</span></td>
            </tr>
          </tbody>
          <slot v-if="subsystem.architecture" />
        </table>
        <p v-if="panel.note">{{ panel.note }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.calibration{display:grid;grid-template-columns:11.375rem minmax(0,1fr);gap:26px;padding:5px 0 14px;color:var(--vp-c-text-1)}
aside{display:flex;align-items:center;flex-direction:column;border-right:1px solid var(--bob-rule);padding-right:18px;text-align:center}
aside img{width:144px;margin:10px 0}
aside strong{font-size:1rem;font-weight:550;line-height:1.45}
aside span{font-size:0.75rem;color:var(--vp-c-text-2)}
.systems{margin-top:16px;width:100%;display:grid;gap:3px}
.systems button{font:inherit;font-size:0.875rem;line-height:1.35;text-align:left;padding:8px 10px;color:var(--bob-body);border-left:2px solid transparent}
.systems button:hover{color:var(--vp-c-text-1);background:var(--vp-c-default-soft)}
.systems button[aria-pressed=true]{background:var(--bob-selected);border-color:var(--bob-link);color:var(--vp-c-text-1)}
aside select{display:none}
.sheet{min-width:0}
table{display:table;width:100%;margin:0;border-collapse:collapse;font-size:0.8125rem;line-height:1.42;font-variant-numeric:tabular-nums}
.sheet :deep(table tr:nth-child(n)){border:0;background:transparent}
.sheet :deep(table td),.sheet :deep(table th){background:transparent}
.sheet :deep(table code){padding:0;background:transparent}
.sheet :deep(table td){font-size:0.8125rem}
:deep(th),:deep(td){text-align:left;font-weight:400;border:0;padding:4px 10px 4px 0;vertical-align:baseline}
:deep(td:last-child){padding-right:0}
thead th{color:var(--vp-c-text-2);font-size:0.75rem;padding:0 0 9px}
thead th:nth-child(1){width:27%}
thead th:nth-child(2){width:22%}
thead th:nth-child(3){width:13%}
:deep(code){font:0.75rem/1.4 var(--vp-font-family-mono);padding:0;background:transparent;color:var(--vp-c-text-1);overflow-wrap:anywhere}
:deep(td code){color:var(--bob-teal)}
:deep(.group th){border-top:1px solid var(--bob-rule);padding:10px 0 4px}
:deep(tbody tr:last-child > *){padding-bottom:10px}
:deep(.group a){font-size:0.875rem;color:var(--bob-link);font-weight:550;text-decoration:none}
:deep(.group a:hover){text-decoration:underline}
:deep(.group code){color:var(--vp-c-text-2);font-size:0.71875rem;margin-left:16px}
.tensor{display:inline-grid;gap:1px;position:relative;padding:2px 7px;font-size:0.75rem}
.tensor div{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;text-align:right;white-space:nowrap}
.tensor::before,.tensor::after{content:"";position:absolute;top:0;bottom:0;width:4px;border-block:1px solid #829ab0}
.tensor::before{left:0;border-left:1px solid #829ab0}
.tensor::after{right:0;border-right:1px solid #829ab0}
p{margin:5px 0 0;padding:10px 0 0;border-top:1px solid var(--bob-rule);color:var(--vp-c-text-2);font-size:0.8125rem;line-height:1.45}
@media(max-height:810px) and (min-width:761px){
  :deep(th),:deep(td){padding-block:2px}
  :deep(.group th){padding-block:6px 3px}
  :deep(tbody tr:last-child > *){padding-bottom:6px}
  .calibration{padding:0 0 10px}
}
@media(max-width:1020px){
  .calibration{display:block}
  aside{display:block;padding:0;border:0;text-align:left;margin-bottom:12px}
  aside :is(img,strong,span,.systems){display:none}
  aside select{display:block;appearance:auto;background:#122233;color:#d5e8ff;border:1px solid #47616d;border-radius:4px;padding:5px 9px;font-size:14px;width:min(100%,240px)}
}
@media(max-width:875px){
  .data,.data thead,.data tbody{display:block}
  .data :deep(tr){display:grid;grid-template-columns:minmax(0,1fr) 112px 68px;gap:0 10px}
  :deep(.group){display:block}
  :deep(.group th){display:block;grid-column:1/-1;padding:10px 0 6px}
  :deep(.group code){display:block;margin:3px 0 0}
  .data :deep(td:last-child){grid-column:1/-1;color:var(--vp-c-text-2);padding-top:0;overflow-wrap:anywhere}
  :deep(.field th),:deep(td){padding-right:0}
  :deep(.field){padding-block:3px}
  .data thead th:nth-child(n){width:auto}
  .data thead th:last-child{display:none}
  :deep(td code){white-space:normal}
}
@media(max-width:465px){
  .data thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .data :deep(.field){grid-template-columns:minmax(0,1fr) auto auto;padding-block:6px;gap:0 7px}
  :deep(.field td:nth-child(2)){max-width:110px}
  :deep(.field td),:deep(.field th){padding-block:1px}
  :deep(.field td:nth-child(3)){color:var(--vp-c-text-2)}
  .tensor{font-size:min(3.1vw,11px)}
  .tensor div{gap:4px}
}
.filters{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.filters:not(:empty){margin-bottom:14px}
.filters select{appearance:auto;max-width:100%;min-width:0;background:var(--vp-c-bg);color:#d8ebfc;border:1px solid #47616d;border-radius:4px;padding:5px 8px;font-size:13px}
.records{max-height:min(55svh,540px);overflow:auto;scrollbar-width:thin;scrollbar-color:#46627b transparent;scrollbar-gutter:stable;padding-right:8px}
.sheet details[open]{overflow-x:auto;scrollbar-width:thin}
.sheet a{text-decoration:none;color:var(--bob-link)}
.sheet a:hover,.sheet button:hover{text-decoration:underline}
.sheet a code{color:var(--vp-c-text-1)}
.sheet button,summary{color:var(--bob-link);font-size:13px;cursor:pointer}
.numbers{display:flex;gap:8px;font-size:11px;min-width:max-content}
.numbers span{flex:1 0 7.5em;text-align:right}
.meaning,.relax-note{margin-left:10px;color:var(--vp-c-text-2);font-size:12px}
.channels{margin-bottom:5px}
.channels thead th:first-child{width:45%}
.channels thead th:not(:first-child){width:27.5%}
.channels tbody th,.channels td{padding-block:5px;border-top:1px solid #304358}
.channels i{display:inline-block;color:#b4ddcd;font:italic 17px/1 Georgia,serif;width:34px}
.channels sub{font-size:12px}
.relaxation{margin:5px 0 16px}
.empty{line-height:1.65}
@media(max-width:1020px){
  .records{max-height:none;overflow:visible;padding:0}
}
@media(max-width:670px){
  .channels i{display:block;margin-bottom:3px}
  .channels .suffix{display:none}
  .channels thead th:first-child{width:46%}
  .channels thead th:not(:first-child){width:27%}
  .channels td,.channels th{padding-right:4px;vertical-align:middle}
  .channels button{font-variant-numeric:tabular-nums;font-size:12px;text-align:left;min-height:40px;overflow-wrap:anywhere}
  .relax-note{display:block;margin:0 0 14px}
  .relaxation{margin-bottom:4px}
  .filters{gap:6px}
  .filters select{width:100%}
  .data .empty{grid-column:1/-1}
}
</style>
