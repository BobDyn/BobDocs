export const revision = 'd081f38d3f7ced62e782656e86a065dfb9617dc8'
export const exampleSource = 'https://github.com/BobDyn/BobLib/blob/' + revision + '/BobLib/'
export const vehicleRecord = exampleSource + 'Records/VehicleDefn/EVBatInvMotDiff_DWBCStabar_DWBCStabarRecord.mo'

export const channels = [
  ['Fx', 'Longitudinal force'],
  ['Fy', 'Lateral force'],
  ['Mx', 'Overturning moment'],
  ['My', 'Rolling resistance moment'],
  ['Mz', 'Aligning moment']
]
export const slipModes = ['Pure', 'Combined']
export const slipKey = (channel:string, mode:string) => 'tire.force.' + channel.toLowerCase() + mode

type Panel = { name: string, records: string[], note?: string }
type Subsystem = { name: string, panels: Panel[], axle?: boolean, architecture?: boolean }
function panel(name:string, records:string[], note?:string): Panel {
  return { name, records, note }
}
export const vehicleParameters: Subsystem[] = [
  { name: 'Suspension', axle:true, panels:[
    panel('Wishbones', ['masses.ucaMass','masses.lcaMass']),
    panel('Upright and tie rod', ['masses.unsprungMass','masses.tieMass']),
    panel('Bellcrank, spring and damper', ['actuation'], 'The record supplies the row count in Real[:, 2]. Each row pairs compression or velocity with force.'),
    panel('Anti-roll bar', ['stabilizer'])
  ] },
  { name: 'Hardpoints', axle:true, panels:[
    panel('Geometry and steering', ['geometry','steering',''], 'Positions use the chassis axes. The opposite side mirrors the lateral coordinate.')
  ] },
  { name: 'Frame and aero', panels:[
    panel('Frame and driver', ['chassis.frame','chassis.frame.baseMass','chassis.frame.driverMass','chassis.frame.mass'], 'The combined mass, center of mass and inertia follow from the frame and driver records.'),
    panel('Aerodynamics', ['aero'], 'nF and nR are the lengths of the front and rear ride-height grids. Rows follow front height and columns follow rear height.')
  ] },
  { name: 'Wheels', axle:true, panels:[
    panel('Geometry, inertia and contact', ['tire.wheel.geometry','tire.wheel.rotation','tire.wheel.vertical'], 'The standard EV uses vertical tire stiffness and damping at the contact patch.'),
    panel('Wheel compliance', ['tire.wheel.compliance'], 'Six optional curves describe translation and rotation at the bearing. The standard EV uses a rigid connection.')
  ] },
  { name: 'Tires', axle:true, panels:[
    panel('Magic Formula 5.2', ['tire.force','tire.force.setup']),
    panel('Slip relaxation', ['tire.force.relaxation'], 'The standard EV uses the two default relaxation lengths because PTX1 and PTY1 are zero.'),
    ...channels.flatMap(([symbol,name]) => slipModes.map(mode => panel(symbol+'  '+name+' / '+mode.toLowerCase()+' slip',[slipKey(symbol,mode)])))
  ] },
  { name: 'Powertrain', panels:[
    panel('Battery', ['battery'], 'The cell voltage, energy, resistance and current tables share the state of charge grid.'),
    panel('Inverter', ['inverter']),
    panel('Motor', ['motor'], 'The standard EV uses the motor limits with the optional torque table disabled.'),
    panel('Transmission and differential', ['transmission','driveline','driveline.differential'], 'The differential selection determines which locking and torque bias parameters apply.'),
    panel('Halfshafts', ['driveline.halfshaft','driveline.frontBrakeHalfshaft'], 'The front brake shafts are present only with inboard front brakes.')
  ] },
  { name: 'Vehicle control', architecture:true, panels:[
    panel('Controller and brakes', ['controller','brakes'], 'The brake and differential enumerations select load paths at build time.')
  ] }
]
export const labels: Record<string,string> = {
  'masses.ucaMass':'Upper wishbone', 'masses.lcaMass':'Lower wishbone', 'masses.unsprungMass':'Unsprung mass', 'masses.tieMass':'Tie rod',
  actuation:'Bellcrank, spring and damper', stabilizer:'Anti-roll bar', geometry:'Wishbones and upright', steering:'Steering rack', '':'Ride height',
  'chassis.frame':'Frame', 'chassis.frame.baseMass':'Base mass', 'chassis.frame.driverMass':'Driver', 'chassis.frame.mass':'Combined mass',
  aero:'Aerodynamic maps', 'tire.wheel.geometry':'Wheel geometry', 'tire.wheel.rotation':'Wheel rotation', 'tire.wheel.vertical':'Vertical contact',
  'tire.wheel.compliance':'Wheel compliance', 'tire.force':'Road friction', 'tire.force.setup':'Operating range', 'tire.force.relaxation':'Slip relaxation',
  battery:'Battery', inverter:'Inverter', motor:'Motor', transmission:'Transmission', driveline:'Final drive',
  'driveline.differential':'Differential', 'driveline.halfshaft':'Rear halfshafts', 'driveline.frontBrakeHalfshaft':'Front brake shafts',
  controller:'Controller', brakes:'Brakes'
}
