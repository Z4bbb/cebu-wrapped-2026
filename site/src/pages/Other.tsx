import type { ReactNode } from 'react';
import { Cite, fmt } from '../chapters/kit';
import { claim } from '../chapters/costModel';
import { num } from '../data';
import { HOW_MANY } from '../story/chapters';
import { lastScene } from '../story/Story';

claim(num('BRT-01') < num('BRT-03') && num('BRT-02') > 20 * num('BRT-03'), 'ridership was just under a target that had been cut');
claim(num('DEN-06') === 7 && num('DEN-07') === 6, 'two reports give six and seven deaths for the same months of 2025');
claim(num('OTH-03') === 23, 'SunStar counted 23 Michelin entries');

interface Entry { date: string; id: string; name: string; text: ReactNode }
export const GROUPS: { title: string; entries: Entry[] }[] = [
  { title: 'Getting around', entries: [
    { date: '13 March', id: 'BRT-01', name: 'The first bus lanes opened', text: <>Three stations: Fuente Osmeña, Cebu Normal University and the South Bus Terminal. By September about {fmt(num('BRT-01'))} people a day were riding. The goal had been {fmt(num('BRT-02'))}, before most of the planned route was dropped; it is now {fmt(num('BRT-03'))}. A morning trip from the terminal to the Capitol, which averaged {num('BRT-04')} minutes in 2020, took {num('BRT-05')}.</> },
    { date: '28 September', id: 'TRN-01', name: 'A jeepney ride became ₱14', text: <>The minimum fare for traditional jeepneys went up by a peso.</> },
  ] },
  { title: 'Made in Cebu', entries: [
    { date: 'August', id: 'OTH-01', name: 'Bato’ng Bunga', text: <>Set in Toledo and Pinamungajan, Elj Seth Tababa&rsquo;s short film follows a family caring for a former miner whose body is turning to stone. It won Best Short Film, Best Director and Best Cinematography at the Sine Kabataan festival.</> },
    { date: '22 to 25 October', id: 'OTH-02', name: 'An art fair on the hill', text: <>TOPS ArtFest brought more than {num('OTH-02')} artists, exhibitors and speakers to Busay, by the organizers&rsquo; count.</> },
  ] },
  { title: 'On the table', entries: [
    { date: 'October', id: 'OTH-03', name: 'Michelin came to Cebu', text: <>SunStar counted {num('OTH-03')} Cebu places in the 2027 guide: 16 Selected and seven Bib Gourmand. They are spread across Cebu, not only the city.</> },
  ] },
  { title: 'Won and played', entries: [
    { date: '11 January', id: 'SPT-01', name: 'The Cebu Marathon', text: <>{fmt(num('SPT-01'))} runners registered, across four distances.</> },
    { date: '25 July', id: 'OTH-05', name: 'First champions in Hong Kong', text: <>A Cebu City youth team beat Macau {'61–52'} to win the first EASL Future Champions tournament.</> },
    { date: '19 December', id: 'OTH-04', name: 'Six in a row', text: <>The Magis Eagles of Sacred Heart School&ndash;Ateneo de Cebu won their sixth straight CESAFI high school title, 68&ndash;66 in the last game.</> },
    { date: 'For 2028', id: 'OTH-06', name: 'Asian Beach Games', text: <>Cebu was chosen to host them in {num('OTH-06')}.</> },
  ] },
  { title: 'Heat, rain and health', entries: [
    { date: '30 July', id: 'RAI-01', name: 'An afternoon of rain', text: <>About {num('RAI-01')} millimeters fell on Cebu City and Mandaue between 1 and 3 p.m. Early reports named at least {num('RAI-02')} flooded areas in the city. There was no official count that we could find.</> },
    { date: 'September', id: 'OTH-08', name: 'Dry fields upland', text: <>Only {num('OTH-08')} of the city&rsquo;s 42 irrigation systems were working during the dry spell, the city agriculturist said.</> },
    { date: 'November', id: 'OTH-07', name: 'Shorter school days', text: <>Several schools cut class hours because of the heat.</> },
    { date: 'To 14 November', id: 'DEN-01', name: 'Dengue', text: <>Cebu City recorded {fmt(num('DEN-01'))} cases and {num('DEN-02')} deaths since January. By early September there had been {num('DEN-05')} deaths, against six or seven in the same months of 2025; <Cite id="DEN-07">two reports</Cite> <Cite id="DEN-06">differ</Cite>. The year was not over, and deaths can be revised.</> },
    { date: 'To 20 November', id: 'DEN-08', name: 'Dengue, outside the city', text: <>Cebu province, which does not include Cebu City, recorded {fmt(num('DEN-08'))} cases and {num('DEN-09')} deaths since January, by its own health office&rsquo;s count.</> },
  ] },
  { title: 'Still waiting to go home', entries: [
    { date: '5 October', id: 'DIS-01', name: 'After Typhoon Tino', text: <>Eleven months after the typhoon of November 2025, {num('DIS-01')} people in Cebu City were still in an evacuation center. In May it had been <Cite id="DIS-02">{fmt(num('DIS-02'))}</Cite>.</> },
    { date: '17 September', id: 'DIS-03', name: 'After the earthquake', text: <>Nearly a year after the earthquake of 30 September 2025 in northern Cebu, {fmt(num('DIS-03'))} people in the province were still displaced. <Cite id="DIS-04">{num('DIS-04')}</Cite> of them were in evacuation centers; the rest were with relatives or friends.</> },
  ] },
  { title: 'Around the city', entries: [
    { date: '7 January', id: 'OTH-11', name: 'Sixth in the Bar', text: <>Jeowy Ompad of the University of San Jose&ndash;Recoletos placed sixth in the 2025 Bar examinations, whose results came out this January.</> },
    { date: 'August', id: 'OTH-09', name: 'A new playground', text: <>One opened at Plaza Independencia, paid for with help from private partners.</> },
    { date: 'December', id: 'OTH-10', name: 'More seniors on the list', text: <>A new city ordinance could bring about {fmt(num('OTH-10'))} more older residents into the ₱12,000 yearly aid.</> },
  ] },
];

/** What the year also held: short entries with a date and a source, outside the main story. */
export function Other() {
  return (
    <main className="page other">
      <p><a href={`#/${lastScene.id}`}>← Back to the story</a></p>
      <h1>What else happened</h1>
      <p>The year was bigger than {HOW_MANY} stories. These are here for the record, in short.</p>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <ul>{g.entries.map((e) => <li key={e.id}><span>{e.date}</span><div><h3>{e.name}</h3><p>{e.text} <Cite id={e.id}>Source</Cite></p></div></li>)}</ul>
        </section>
      ))}
      <p><a href="#/sources">Sources and methods</a></p>
    </main>
  );
}
