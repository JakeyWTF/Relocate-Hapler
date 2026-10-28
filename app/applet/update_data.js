import fs from 'fs';

let content = fs.readFileSync('src/data/countries.ts', 'utf8');

// Update passport requirements for the 9 countries previously marked as 'six-months'
// Thailand
content = content.replace(
  /id: 'thailand'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'five-year'")
);
content = content.replace(
  /id: 'thailand'[\s\S]*?passportLabel: 'Загранпаспорт \(срок действия от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (срок действия от 6 месяцев)'", "passportLabel: 'Достаточно 5-летнего загранпаспорта (срок от 6 мес)'")
);

// Turkey
content = content.replace(
  /id: 'turkey'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'five-year'")
);
content = content.replace(
  /id: 'turkey'[\s\S]*?passportLabel: 'Загранпаспорт \(действующий от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (действующий от 6 месяцев)'", "passportLabel: 'Достаточно 5-летнего загранпаспорта (срок от 6 мес)'")
);

// UAE
content = content.replace(
  /id: 'uae'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'five-year'")
);
content = content.replace(
  /id: 'uae'[\s\S]*?passportLabel: 'Загранпаспорт \(срок от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (срок от 6 месяцев)'", "passportLabel: 'Достаточно 5-летнего загранпаспорта (срок от 6 мес)'")
);

// Indonesia
content = content.replace(
  /id: 'indonesia'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'five-year'")
);
content = content.replace(
  /id: 'indonesia'[\s\S]*?passportLabel: 'Загранпаспорт \(действительный от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (действительный от 6 месяцев)'", "passportLabel: 'Достаточно 5-летнего загранпаспорта (срок от 6 мес)'")
);

// Vietnam
content = content.replace(
  /id: 'vietnam'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'five-year'")
);
content = content.replace(
  /id: 'vietnam'[\s\S]*?passportLabel: 'Загранпаспорт \(срок действия от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (срок действия от 6 месяцев)'", "passportLabel: 'Достаточно 5-летнего загранпаспорта (срок от 6 мес)'")
);

// Mexico
content = content.replace(
  /id: 'mexico'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'five-year'")
);
content = content.replace(
  /id: 'mexico'[\s\S]*?passportLabel: 'Загранпаспорт \(от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (от 6 месяцев)'", "passportLabel: 'Достаточно 5-летнего загранпаспорта (срок от 6 мес)'")
);

// USA -> biometric-ten-year
content = content.replace(
  /id: 'usa'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'biometric-ten-year'")
);
content = content.replace(
  /id: 'usa'[\s\S]*?passportLabel: 'Загранпаспорт \(действующий от 6 месяцев после въезда\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (действующий от 6 месяцев после въезда)'", "passportLabel: 'Биометрический 10-летний загранпаспорт'")
);

// Canada -> biometric-ten-year
content = content.replace(
  /id: 'canada'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'biometric-ten-year'")
);
content = content.replace(
  /id: 'canada'[\s\S]*?passportLabel: 'Загранпаспорт \(срок от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (срок от 6 месяцев)'", "passportLabel: 'Биометрический 10-летний загранпаспорт'")
);

// Australia -> biometric-ten-year
content = content.replace(
  /id: 'australia'[\s\S]*?passportRequirement: 'six-months'/g,
  (match) => match.replace("passportRequirement: 'six-months'", "passportRequirement: 'biometric-ten-year'")
);
content = content.replace(
  /id: 'australia'[\s\S]*?passportLabel: 'Загранпаспорт \(действующий от 6 месяцев\)'/g,
  (match) => match.replace("passportLabel: 'Загранпаспорт (действующий от 6 месяцев)'", "passportLabel: 'Биометрический 10-летний загранпаспорт'")
);

fs.writeFileSync('src/data/countries.ts', content, 'utf8');
console.log('Successfully updated passport requirements in countries.ts');
