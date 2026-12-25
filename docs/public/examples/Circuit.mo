model Circuit "Unit capacitor with a nonlinear shunt and imposed current"
  parameter Real conductance = 1;
  input Real supply;
  Real voltage(start = 1, fixed = true);
  Real current(start = 0.5);
  output Real power;
equation
  der(voltage) = supply - current;
  current + current^3 = conductance * voltage;
  power = voltage * current;
end Circuit;
