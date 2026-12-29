/* More theory questions for topics that have few or no calculation templates. Always add to the end: a question's id is its place in the list. */
(() => {
const f = (t, s) => UTME.facts(t, s.trim().split('\n').map(l => l.split('|').map(x => x.trim())));
f('M10', `
The converse of p ⇒ q is|q ⇒ p|~p ⇒ ~q|~q ⇒ ~p|p ∧ q|The converse swaps the two parts.
The contrapositive of p ⇒ q is|~q ⇒ ~p|q ⇒ p|~p ⇒ ~q|p ⇒ ~q|Swap the parts and negate both. It is always equivalent to p ⇒ q.
The inverse of p ⇒ q is|~p ⇒ ~q|q ⇒ p|~q ⇒ ~p|p ∨ q|Negate both parts and keep the order.
If p ⇒ q and q ⇒ r, then|p ⇒ r|r ⇒ p|q ⇒ p|p ⇒ ~r|This is the chain rule.
What is the negation of "Some birds cannot fly"?|All birds can fly|No bird can fly|Some birds can fly|All birds cannot fly|The negation of "some are not" is "all are".
p ∨ q (p or q) is false only when|both p and q are false|both are true|only p is true|only q is true|One true part is enough to make "or" true.
The negation of "x > 5" is|x ≤ 5|x < 5|x ≥ 5|x = 5|If x is not greater than 5, it is less than or equal to 5.
"If a shape is a square, then it is a rectangle." Which statement follows?|If a shape is not a rectangle, it is not a square|If a shape is a rectangle, it is a square|If a shape is not a square, it is not a rectangle|All rectangles are squares|This is the contrapositive.
p is true and q is false. Which of these is true?|p ∨ q|p ∧ q|p ⇒ q|~p|"Or" needs only one true part.
~(~p) is the same as|p|~p|p ∧ ~p|q|Negating twice brings back the statement.
No thief is honest. Audu is honest. The valid conclusion is|Audu is not a thief|Audu is a thief|All honest people are rich|Some thieves are honest|Honest people and thieves have no member in common.
What is the negation of "No student failed"?|At least one student failed|All students failed|No student passed|All students passed|One failure is enough to make the statement untrue.`);
f('M25', `
To construct an angle of 60° you first draw|an arc and cross it with the same radius|a semicircle and bisect it|two parallel lines|a square|The three points form an equilateral triangle.
To construct an angle of 75° you can bisect the angle between|60° and 90°|30° and 60°|90° and 120°|0° and 90°|75° is half-way between 60° and 90°.
To construct an angle of 105° you can bisect the angle between|90° and 120°|60° and 90°|120° and 180°|45° and 90°|105° is half-way between 90° and 120°.
To construct an angle of 135° you can bisect the angle between|90° and 180°|60° and 120°|0° and 180°|120° and 180°|135° is half-way between 90° and 180°.
The centre of the circle through the three corners of a triangle is where|the perpendicular bisectors of the sides meet|the angle bisectors meet|the medians meet|the heights meet|Points on a perpendicular bisector are equidistant from two corners.
The centre of the circle that touches the three sides of a triangle is where|the angle bisectors meet|the perpendicular bisectors meet|the medians meet|the heights meet|Points on an angle bisector are equidistant from two sides.
A goat is tied to a post by a rope 4 m long on open ground. The edge of the area it can graze is|a circle of radius 4 m|a square of side 4 m|a circle of radius 2 m|a line 4 m long|It is a fixed distance from a fixed point.
P is equidistant from two parallel lines 6 cm apart. The locus of P is|a parallel line 3 cm from each|a circle of radius 3 cm|a line at 90° to both|two lines 6 cm apart|It lies half-way between the lines.
The locus of the centre of a wheel rolling along a flat road is|a straight line parallel to the road|a circle|a curve that touches the road|a line at 90° to the road|The centre is always one radius above the road.
AB is a fixed line. P moves so that angle APB = 90°. The locus of P is|a circle with AB as diameter|a line parallel to AB|the perpendicular bisector of AB|a square on AB|The angle in a semicircle is 90°.
How many points are 3 cm from A and also 3 cm from B when AB = 4 cm?|2|1|0|4|The two circles cross at two points because 3 + 3 is more than 4.
How many points are 3 cm from A and also 3 cm from B when AB = 6 cm?|1|2|0|3|The circles only touch, at the middle of AB.`);
f('P15', `
The attraction between molecules of the same kind is|cohesion|adhesion|diffusion|viscosity|Adhesion is between molecules of different kinds.
The attraction between water molecules and glass is|adhesion|cohesion|osmosis|tension|It makes water wet glass.
Which state of matter has a fixed volume but no fixed shape?|Liquid|Solid|Gas|Plasma|A liquid takes the shape of its container.
The random movement of smoke particles in air is caused by|air molecules hitting them|gravity|convection only|light falling on them|This is Brownian motion.
When a gas is heated at constant volume, its pressure rises because the molecules|hit the walls harder and more often|get bigger|stick together|become fewer|Their average speed goes up.
The temperature of a gas is a measure of the|average kinetic energy of its molecules|number of its molecules|size of its molecules|potential energy only|Higher temperature means faster molecules.
How does surface tension change when water is heated?|It becomes less|It becomes more|It does not change|It doubles|Faster molecules hold together less strongly.
The unit of surface tension is|N/m|N/m²|N m|J/m|Surface tension is force per unit length.
A liquid that does not wet glass has an angle of contact that is|greater than 90°|less than 90°|equal to 0°|equal to 45°|Mercury is an example.
Which of these is a crystalline solid?|Common salt|Glass|Rubber|Plastic|Its particles are in a regular pattern. Glass is amorphous.
Diffusion is slowest in|solids|liquids|gases|a vacuum|Particles of a solid only vibrate in place.
Raindrops are round because of|surface tension|viscosity|friction|gravity|Surface tension pulls the surface to the smallest area.`);
f('P22', `
Heat travels through a metal spoon mainly by|conduction|convection|radiation|evaporation|Free electrons carry the energy along the metal.
Heat travels through water in a kettle mainly by|convection|conduction|radiation|sublimation|Hot water rises and cold water sinks.
Which method of heat transfer does not need a material?|Radiation|Conduction|Convection|Evaporation|It travels as infrared waves.
At night, a breeze blows from|land to sea|sea to land|east to west|the sky to the land|The land cools faster, so warm air rises over the sea.
The cork of a vacuum flask reduces heat loss by|conduction and convection|radiation only|conduction only|radiation and conduction|Cork is a poor conductor and it stops air from moving.
Which surface gives out heat fastest?|Dull black|Shiny silver|White|Polished copper|Good absorbers are also good radiators.
The freezing unit is at the top of a refrigerator because|cold air sinks|cold air rises|heat rises by radiation|metals conduct better at the top|Cold air is denser, so it falls and cools the food.
Woollen clothes keep us warm because they|trap air, which is a poor conductor|produce heat|conduct heat well|reflect all light|Trapped air slows the loss of body heat.
A cooking pot has a plastic handle because plastic is|a poor conductor of heat|a good conductor of heat|cheap to melt|a good radiator|The handle stays cool.
In hot places, houses are painted white because white|reflects heat|absorbs heat|conducts heat|gives out heat quickly|Less heat enters the house.
The rate of heat conduction along a bar increases when the bar is|shorter and thicker|longer and thinner|longer and thicker|painted black|Rate = kAΔθ/l.
Ventilators are placed near the ceiling because|warm air is less dense and rises|warm air is denser|cold air rises|radiation goes upwards|Warm stale air leaves at the top and cool air enters lower down.`);
f('P34', `
Two magnets attract when|unlike poles face each other|like poles face each other|both are north poles|both are south poles|Unlike poles attract and like poles repel.
Outside a bar magnet, field lines go from|north to south|south to north|the middle to the ends|east to west|Inside the magnet they go from south to north.
A point where two magnetic fields cancel is called|a neutral point|a pole|a domain|an axis|The resultant field there is zero.
Which material is best for a permanent magnet?|Steel|Soft iron|Copper|Aluminium|Steel is hard to demagnetise.
Which of these is not attracted by a magnet?|Copper|Iron|Nickel|Cobalt|Copper is not ferromagnetic.
At the magnetic equator, the angle of dip is|0°|90°|45°|180°|The field there is horizontal.
The best way to make a magnet is to use|direct current in a coil|alternating current in a coil|gentle heating|slow cooling in water|Direct current gives a steady field in one direction.
Magnetic keepers are used to|stop magnets from losing their magnetism|make magnets stronger|carry magnets|change the poles|They form a closed loop of magnetism.
Magnetic lines of force|never cross each other|cross at the poles|cross at the neutral point|are always straight|A crossing would mean two directions at one point.
Breaking a bar magnet into two gives|two magnets, each with two poles|one north and one south pole|two pieces with no magnetism|four magnets|A single pole cannot be separated.
Which instrument measures the angle of dip?|Dip circle|Voltmeter|Barometer|Hydrometer|Its needle turns in a vertical plane.
A magnetic shield for a delicate instrument is made of|soft iron|copper|wood|plastic|Soft iron draws the field lines into itself.`);
f('P41', `
Which of these is a semiconductor?|Silicon|Copper|Rubber|Silver|Germanium is another.
A p-type semiconductor is made by adding|boron|phosphorus|arsenic|antimony|Boron has 3 outer electrons and leaves a hole.
The majority carriers in an n-type semiconductor are|electrons|holes|protons|positive ions|The added atom gives an extra electron.
Changing a.c. to d.c. is called|rectification|amplification|modulation|transformation|Diodes are used for this.
A capacitor in a rectifier circuit is used to|smooth the output|raise the voltage|change d.c. to a.c.|reduce the frequency to zero|It fills the gaps between the peaks.
In a transistor, the emitter current equals|base current + collector current|collector current − base current|base current × collector current|base current only|I_E = I_B + I_C.
A transistor can be used as|an amplifier and a switch|a transformer|a battery|a fuse only|A small base current controls a large collector current.
In reverse bias, a p-n junction|passes almost no current|passes a large current|becomes a conductor|gives out light|The depletion layer becomes wider.
Adding a small amount of impurity to a pure semiconductor is called|doping|rectifying|biasing|charging|It increases the number of charge carriers.
A pure semiconductor is also called|intrinsic|extrinsic|p-type|n-type|A doped one is extrinsic.
A single diode in an a.c. circuit gives|half-wave rectification|full-wave rectification|no output|amplification|It passes only one half of each cycle.
The base of a transistor is|very thin and lightly doped|very thick and heavily doped|the largest part|made of metal|Most carriers can then pass to the collector.`);
f('P42', `
Which instrument measures the diameter of a thin wire best?|Micrometer screw gauge|Metre rule|Vernier calliper|Tape rule|It reads to 0.01 mm.
Which instrument measures the internal diameter of a tube?|Vernier calliper|Metre rule|Micrometer screw gauge|Spring balance|Its inner jaws fit inside the tube.
The reading accuracy of a metre rule is|0.1 cm|0.01 cm|1 cm|0.001 cm|The smallest division is 1 mm.
Which quantity goes on the horizontal axis of a graph?|The one you choose and change|The one you measure as a result|The one with no unit|The larger one|The chosen quantity is the independent variable.
The best line on a graph should|pass through or near most of the points|join every point|always pass through the origin|start from the first point only|Points should be balanced on both sides of the line.
A pendulum experiment should be done away from fans to|avoid draughts|reduce gravity|cool the bob|avoid parallax|Moving air disturbs the swing.
In a pin experiment with a glass block, pins should be|upright and well spaced|slanted|very close together|placed inside the block|This makes the rays more accurate.
The angle of swing of a simple pendulum should be|small|as large as possible|exactly 90°|greater than 45°|The formula T = 2π√(l/g) holds for small angles.
Before using an ammeter, you should check for|zero error|temperature|the maker's name|its weight|The needle should rest at zero.
An ammeter is joined in a circuit|in series|in parallel|across the battery alone|across the resistor|All the current must pass through it.
A voltmeter is joined|in parallel with the resistor|in series with the resistor|in place of the key|in series with the battery|It measures the p.d. between two points.
In a graph of V against I for a resistor, the slope is|the resistance|the current|the power|the charge|R = V/I.
Which is the best way to write a precaution?|I avoided parallax error when reading the rule|Avoid parallax error|Parallax error is bad|One must be careful|Use the past tense and say what you did.`);
f('C1', `
Which method separates salt from its solution in water and keeps the water?|Distillation|Filtration|Evaporation|Decantation|The steam is cooled and collected.
Which method separates sand from water?|Filtration|Distillation|Sublimation|Chromatography|Sand does not dissolve and stays on the filter paper.
Crude oil is separated into fractions by|fractional distillation|filtration|sublimation|evaporation|Its parts have different boiling ranges.
Which of these is a mixture?|Air|Water|Common salt|Oxygen|Its parts are not joined chemically.
Which of these is an element?|Sulphur|Brass|Water|Sugar|It cannot be split into simpler substances.
Which of these is a physical change?|Melting of ice|Burning of paper|Rusting of iron|Souring of milk|No new substance is formed.
Adding salt to water makes its boiling point|higher|lower|the same|zero|Impurities raise the boiling point.
Two solids that dissolve in water but have different solubilities can be separated by|fractional crystallisation|filtration|sublimation|a separating funnel|The less soluble one forms crystals first.
Iron filings are separated from sulphur powder with|a magnet|a filter paper|a separating funnel|a burette|Only iron is attracted.
Which substance sublimes when heated?|Ammonium chloride|Sodium chloride|Sugar|Copper(II) oxide|It changes from solid to vapour without melting.
In chromatography, a substance that moves farthest is the one that|dissolves best in the solvent|is heaviest|sticks most to the paper|has no colour|It spends more time in the moving solvent.
Pouring off a liquid from a solid that has settled is|decantation|filtration|distillation|precipitation|It is quick but not complete.`);
f('C7', `
Which compound is held by ionic bonds?|Magnesium oxide|Methane|Ammonia|Carbon(IV) oxide|A metal gives electrons to a non-metal.
Which compound is covalent?|CCl₄|NaCl|CaO|KBr|Carbon and chlorine are both non-metals.
How many electrons are shared in a double covalent bond?|4|2|6|8|Two pairs are shared.
Metals conduct electricity because they have|free electrons|free protons|fixed ions only|shared pairs of electrons|The electrons move through the metal.
Which bond holds the hydrogen and oxygen atoms inside a water molecule?|Covalent|Ionic|Metallic|Hydrogen|Hydrogen bonds act between molecules, not inside them.
Which force acts between atoms of argon?|Van der Waals forces|Ionic bonds|Hydrogen bonds|Covalent bonds|Noble gas atoms are held only weakly.
Which of these can form hydrogen bonds with itself?|HF|HCl|CH₄|H₂|H must be joined to N, O or F.
The shape of a BF₃ molecule is|trigonal planar|tetrahedral|linear|bent|There are three bonding pairs at 120°.
The type of bond that holds diamond together is|covalent|ionic|metallic|hydrogen|Each carbon is joined to four others.
An atom X has the configuration 2, 8, 1. In bonding with chlorine it|loses one electron|gains one electron|shares two electrons|loses seven electrons|It reaches the stable form 2, 8.
Ionic compounds have high melting points because|strong forces hold the ions together|their molecules are light|they contain free electrons|they have weak bonds|Much energy is needed to separate the ions.
Which molecule is linear?|BeCl₂|H₂O|NH₃|CH₄|There are two bonding pairs and no lone pair on Be.`);
f('C18', `
About what percentage of air by volume is oxygen?|21%|78%|0.03%|1%|Nitrogen makes up about 78%.
Which gas in air is needed for burning?|Oxygen|Nitrogen|Argon|Carbon(IV) oxide|It supports burning but does not burn.
Which gas boils off first when liquid air is warmed?|Nitrogen|Oxygen|Argon|Water vapour|It has the lowest boiling point of the three gases, −196°C.
Alkaline pyrogallol is used to absorb|oxygen|nitrogen|argon|carbon(IV) oxide|It turns brown as it takes in oxygen.
Which substance removes carbon(IV) oxide from air?|Sodium hydroxide solution|Dilute HCl|Water vapour|Copper|CO₂ is acidic and reacts with alkali.
Noble gases are unreactive because they have|full outer shells|no electrons|low density|no protons|They do not need to gain or lose electrons.
How many electrons are in the outer shell of helium?|2|8|1|0|Its only shell holds just 2.
Which noble gas is radioactive?|Radon|Neon|Helium|Argon|It is given out by some rocks.
Which gas is used with oxygen by deep-sea divers?|Helium|Hydrogen|Chlorine|Methane|It dissolves less in blood than nitrogen does.
80 cm³ of air is passed over hot copper. About what volume of gas is left? (Air is 21% oxygen)|63 cm³|17 cm³|80 cm³|21 cm³|Oxygen removed = 0.21 × 80 = 16.8 cm³.
Which gas is used to keep packed foods fresh?|Nitrogen|Oxygen|Chlorine|Hydrogen|It stops oxygen from spoiling the food.
Which noble gas is most common in air?|Argon|Helium|Neon|Xenon|It makes up about 0.9% of air.`);
f('C19', `
Which salt causes permanent hardness?|Calcium tetraoxosulphate(VI)|Calcium hydrogentrioxocarbonate(IV)|Sodium chloride|Sodium trioxocarbonate(IV)|Boiling does not remove it.
Boiling removes temporary hardness because it forms|solid calcium trioxocarbonate(IV)|calcium chloride|sodium chloride|calcium oxide|Ca(HCO₃)₂ → CaCO₃ + H₂O + CO₂.
Alum is added to town water to|make fine particles settle|kill germs|add taste|remove hardness|This step is called coagulation.
One advantage of hard water is that it|helps build strong bones and teeth|lathers easily|saves soap|does not form fur|It supplies calcium.
Scum forms when soap meets|calcium ions|sodium ions|chloride ions|hydrogen gas|The calcium salt of the soap does not dissolve.
Which substance is hygroscopic but does not form a solution in the water it absorbs?|Copper(II) oxide|Sodium hydroxide|Calcium chloride|Iron(III) chloride|The other three are deliquescent.
Which method gives the purest water?|Distillation|Filtration|Chlorination|Boiling|It leaves all dissolved solids behind.
Water is a good solvent for ionic compounds because it is|polar|heavy|colourless|neutral|Its charged ends pull the ions apart.
Water turns cobalt(II) chloride paper from|blue to pink|pink to blue|white to blue|red to blue|This is a test for water.
How many moles of water are in one mole of washing soda crystals?|10|5|7|2|Na₂CO₃·10H₂O.
Iodine is sometimes added to drinking water to prevent|goitre|cholera|malaria|tooth decay|Fluoride is added to prevent tooth decay.
Cold water reacts with sodium to give|sodium hydroxide and hydrogen|sodium oxide and oxygen|sodium chloride|sodium hydride only|2Na + 2H₂O → 2NaOH + H₂.`);
f('C20', `
Which gas is given off by car exhausts when fuel burns with too little oxygen?|Carbon(II) oxide|Oxygen|Hydrogen|Nitrogen|It is poisonous and has no smell.
The ozone layer protects us from|ultraviolet rays|infrared rays|radio waves|sound waves|Too much ultraviolet causes skin cancer.
Which is a greenhouse gas?|Methane|Nitrogen|Oxygen|Argon|It traps heat near the earth.
Which metal in old petrol was a dangerous pollutant?|Lead|Iron|Zinc|Sodium|It harms the brain. Unleaded petrol avoids it.
Acid rain damages limestone buildings because|acid reacts with calcium trioxocarbonate(IV)|acid dissolves sand|rain freezes in cracks only|limestone is a metal|CaCO₃ reacts and gives a salt, water and CO₂.
Oil spilled on water harms fish mainly because it|stops oxygen from dissolving in the water|makes the water cold|adds oxygen|makes the water hard|It forms a layer on the surface.
Which of these is biodegradable?|Paper|Polyethene bag|Glass bottle|Tin can|Bacteria can break it down.
Which practice reduces air pollution?|Planting trees|Burning refuse|Bush burning|Gas flaring|Trees take in carbon(IV) oxide.
Untreated sewage in rivers causes|a fall in dissolved oxygen|a rise in dissolved oxygen|ozone loss|cleaner water|Bacteria use up oxygen as they break it down.
Which device in cars changes harmful gases to less harmful ones?|Catalytic converter|Carburettor|Radiator|Alternator|It changes CO to CO₂ and NO to N₂.
Gas flaring in oil fields adds mainly to|air pollution and global warming|soil fertility|the ozone layer|water hardness|It releases CO₂ and heat.
Which pollutant comes from burning coal that contains sulphur?|Sulphur(IV) oxide|Ammonia|Chlorine|Ozone|S + O₂ → SO₂.`);
f('C21', `
Which gas burns in air with a "pop" sound?|Hydrogen|Oxygen|Nitrogen|Carbon(IV) oxide|2H₂ + O₂ → 2H₂O.
Which oxide is amphoteric?|Al₂O₃|CO₂|Na₂O|CO|It reacts with both acids and alkalis.
Which oxide is neutral?|CO|SO₂|CaO|CO₂|It does not react with acids or alkalis.
The stable form of sulphur at room temperature is|rhombic|monoclinic|plastic|amorphous|It is stable below 96°C.
Sulphur is mined from deep underground by the|Frasch process|Haber process|Contact process|Solvay process|Superheated water melts the sulphur.
Which reagent tests for tetraoxosulphate(VI) ions?|Barium chloride and dilute HCl|Silver trioxonitrate(V)|Lime water|Starch solution|A white precipitate that does not dissolve in the acid forms.
Hydrogen sulphide turns lead(II) ethanoate paper|black|white|blue|red|Black PbS forms.
SO₂ turns acidified potassium heptaoxodichromate(VI) from|orange to green|green to orange|purple to blue|colourless to pink|SO₂ is a reducing agent.
Which acid is made by the contact process?|H₂SO₄|HNO₃|HCl|H₂CO₃|SO₂ is changed to SO₃ on the way.
What should you do when diluting concentrated H₂SO₄?|Add the acid slowly to water|Add water quickly to the acid|Heat the acid first|Mix them in a closed bottle|Adding water to acid can make it boil and splash.
Hydrogen is collected over water because it is|only slightly soluble in water|very soluble in water|denser than air|coloured|It is also less dense than air.
Which use of oxygen is correct?|Helping patients to breathe|Filling balloons|Putting out fires|Hardening oils|It is also used in making steel and in welding.`);
f('C22', `
Which halogen is the most reactive?|Fluorine|Chlorine|Bromine|Iodine|Reactivity falls down group 7.
The colour of chlorine gas is|greenish-yellow|red-brown|violet|colourless|Bromine vapour is red-brown and iodine vapour is violet.
Iodine turns starch solution|blue-black|red|green|yellow|This is the test for iodine or for starch.
Bromide ions with silver trioxonitrate(V) solution give a precipitate that is|cream|white|yellow|blue|AgCl is white and AgI is yellow.
Which reagent is used with concentrated HCl to prepare chlorine in the laboratory?|Manganese(IV) oxide|Zinc|Copper|Calcium oxide|MnO₂ oxidises the acid.
When chlorine is bubbled into potassium iodide solution, the solution turns|brown|green|blue|colourless|Iodine is set free.
Halogens have how many electrons in the outer shell?|7|1|2|8|They gain one electron to form X⁻.
Which use of chlorine is correct?|Treating drinking water|Filling balloons|Making steel hard|Feeding plants|It kills germs.
Hydrogen chloride gas is prepared from sodium chloride and|concentrated H₂SO₄|dilute NaOH|water|limewater|NaCl + H₂SO₄ → NaHSO₄ + HCl.
Down group 7, the boiling points of the halogens|increase|decrease|stay the same|fall to zero|Forces between the larger molecules are stronger.
Chlorine reacts with cold dilute sodium hydroxide to give|NaCl, NaOCl and water|NaCl only|HCl and Na|NaClO₃ only|The solution is used as a bleach.
Which polymer is made from a chlorine compound?|PVC|Polyethene|Nylon|Starch|It is made from chloroethene.`);
f('C23', `
The catalyst used in the Haber process is|iron|platinum|nickel|vanadium(V) oxide|N₂ + 3H₂ ⇌ 2NH₃.
Ammonia is collected by upward delivery because it is|less dense than air|denser than air|insoluble in water|coloured|It is also too soluble to collect over water.
Which gas is a brown gas?|NO₂|NO|N₂O|N₂|NO turns brown in air because it forms NO₂.
Heating lead(II) trioxonitrate(V) gives lead(II) oxide, oxygen and|nitrogen(IV) oxide|nitrogen|ammonia|hydrogen|2Pb(NO₃)₂ → 2PbO + 4NO₂ + O₂.
Heating potassium trioxonitrate(V) gives oxygen and|potassium dioxonitrate(III)|potassium oxide|potassium metal|nitrogen(IV) oxide|2KNO₃ → 2KNO₂ + O₂.
Nitrogen is unreactive at room temperature because of its|strong triple bond|low density|small mass|lack of electrons|Much energy is needed to break N≡N.
Ammonia reacts with hydrogen chloride to give|white fumes|a brown gas|a blue solution|a black solid|NH₃ + HCl → NH₄Cl.
Ammonia is prepared in the laboratory by heating an ammonium salt with|calcium hydroxide|dilute acid|copper|sulphur|2NH₄Cl + Ca(OH)₂ → CaCl₂ + 2H₂O + 2NH₃.
Which is a major use of ammonia?|Making fertilisers|Filling light bulbs|Hardening steel|Making glass|Ammonium salts and urea supply nitrogen to plants.
The lightning in a storm helps plants by|changing nitrogen to oxides that form nitrates|warming the soil|killing pests|making oxygen|N₂ + O₂ → 2NO is the first step.
Bacteria that change nitrates back to nitrogen gas are called|denitrifying|nitrogen-fixing|nitrifying|saprophytic|They take nitrogen out of the soil.
With excess ammonia solution, copper(II) ions give a colour that is|deep blue|red-brown|pale green|colourless|The ion [Cu(NH₃)₄]²⁺ forms.`);
f('C24', `
In diamond, each carbon atom is joined to how many others?|4|3|2|6|This makes diamond very hard.
Graphite is used as a lubricant because its|layers slide over each other|atoms are free|melting point is low|bonds are ionic|Only weak forces hold the layers.
Which allotrope of carbon is used in drill bits?|Diamond|Graphite|Charcoal|Soot|It is the hardest natural substance.
Producer gas is a mixture of|CO and N₂|CO and H₂|CO₂ and O₂|H₂ and N₂|It is made by passing air over red-hot coke.
Carbon(IV) oxide turns lime water|milky|blue|red|black|Solid CaCO₃ forms.
Carbon(IV) oxide is prepared from a trioxocarbonate(IV) and|dilute acid|dilute alkali|water|ammonia|CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂.
Solid carbon(IV) oxide is called|dry ice|heavy water|water gas|soda ash|It changes straight to gas when warmed.
Which substance removes coloured impurities from sugar solution?|Activated charcoal|Coke|Graphite|Diamond|It adsorbs them on its large surface.
Carbon(II) oxide is dangerous because it|joins with haemoglobin|smells strongly|burns the skin|turns blood blue|Blood then carries less oxygen.
Which trioxocarbonate(IV) breaks down on heating?|CuCO₃|Na₂CO₃|K₂CO₃|None of them|CuCO₃ → CuO + CO₂.
Which type of coal has the highest carbon content?|Anthracite|Peat|Lignite|Bituminous coal|It also gives the most heat.
The gas used in fizzy drinks is|carbon(IV) oxide|oxygen|carbon(II) oxide|nitrogen|It dissolves under pressure.`);
f('C25', `
The chief ore of iron is|haematite|bauxite|cassiterite|galena|Haematite is Fe₂O₃.
Tin is obtained from|cassiterite|bauxite|haematite|malachite|Cassiterite is SnO₂.
The main reducing agent in the blast furnace is|carbon(II) oxide|limestone|oxygen|slag|Fe₂O₃ + 3CO → 2Fe + 3CO₂.
Which metal is found free in nature?|Gold|Sodium|Zinc|Aluminium|It is very unreactive.
Which metal is the most reactive?|Potassium|Zinc|Iron|Copper|It is at the top of the reactivity series.
Aluminium does not corrode easily because it|has a thin protective oxide layer|is unreactive|is dense|is an alloy|The oxide stops air and water from reaching the metal.
What is seen when zinc is put into copper(II) tetraoxosulphate(VI) solution?|A red-brown solid forms and the blue fades|The solution turns deeper blue|A white gas forms|Nothing happens|Zn + CuSO₄ → ZnSO₄ + Cu.
Sodium is extracted by|electrolysis of melted sodium chloride|heating sodium oxide with carbon|electrolysis of dilute brine|heating with iron|In water, hydrogen would form instead of sodium.
Which metal gives a yellow flame?|Sodium|Potassium|Calcium|Copper|Potassium gives lilac.
Copper is purified by|electrolysis|fractional distillation|sublimation|filtration|The impure copper is the anode.
Which metal is used for overhead electric cables because it is light and conducts well?|Aluminium|Lead|Iron|Gold|It is usually strengthened with a steel core.
Calcium is prepared by electrolysis because|it is too reactive to be reduced by carbon|it is a poor conductor|it is found free|its ore is liquid|Metals high in the series need electrolysis.`);
f('C26', `
Bronze is an alloy of|copper and tin|copper and zinc|iron and carbon|lead and tin|Copper and zinc make brass.
Which ion is blue in solution?|Cu²⁺|Fe²⁺|Zn²⁺|Na⁺|Fe²⁺ is pale green.
Why is Zn²⁺ colourless?|Its d orbitals are full|It has no electrons|It is very small|It has a high mass|No electron can move between d levels.
Which of these is a transition metal?|Chromium|Calcium|Aluminium|Potassium|Its d orbitals are partly filled.
Which transition metal is used to harden vegetable oils?|Nickel|Iron|Copper|Zinc|It is the catalyst for adding hydrogen.
The colour of the MnO₄⁻ ion is|purple|orange|green|yellow|Cr₂O₇²⁻ is orange.
Alloys are harder than pure metals because|atoms of different sizes stop layers from sliding|they contain no electrons|they melt easily|they are compounds|The regular pattern of atoms is broken.
Steel is an alloy of iron and|carbon|copper|tin|zinc|More carbon makes it harder and more brittle.
The form of iron that is nearly pure is|wrought iron|cast iron|pig iron|high-carbon steel|It is easy to bend and shape.
The oxidation state of iron in K₃Fe(CN)₆ is|+3|+2|+6|0|3(+1) + x + 6(−1) = 0, so x = +3.
Which alloy is used for making coins and statues because it resists corrosion?|Bronze|Solder|Cast iron|Mild steel|It is copper with tin.
The electron configuration of the outer part of Cr (atomic number 24) is|3d⁵ 4s¹|3d⁴ 4s²|3d⁶ 4s⁰|3d³ 4s²|A half-filled d level is more stable.`);
f('C27', `
The general formula of alkanes is|CₙH₂ₙ₊₂|CₙH₂ₙ|CₙH₂ₙ₋₂|CₙHₙ|They have only single bonds.
The general formula of alkynes is|CₙH₂ₙ₋₂|CₙH₂ₙ₊₂|CₙH₂ₙ|CₙH₂ₙ₊₁|They have a triple bond.
Which compound can show geometric isomerism?|But-2-ene|Ethene|Propane|But-1-ene|Each C of the double bond must have two different groups.
The functional group of alkanols is|–OH|–COOH|–CHO|–NH₂|–COOH belongs to alkanoic acids.
How many isomers has C₄H₁₀?|2|1|3|4|Butane and 2-methylpropane.
A hydrocarbon contains only|carbon and hydrogen|carbon and oxygen|hydrogen and oxygen|carbon, hydrogen and oxygen|Many fuels are hydrocarbons.
Which compound is unsaturated?|C₃H₆|C₃H₈|CH₄|C₂H₆|It fits CₙH₂ₙ, so it has a double bond.
The name of CH₃CH₂CH₂OH is|propan-1-ol|propan-2-ol|propanal|propanoic acid|The –OH group is on carbon 1.
Successive members of a homologous series have relative molecular masses that differ by|14|12|16|2|CH₂ = 12 + 2.`);
f('C28', `
The general reaction of alkanes in plenty of oxygen gives|CO₂ and H₂O|CO and H₂|C and H₂O|CO₂ and H₂|This is complete combustion.
Which fraction of crude oil is used as fuel for jet planes?|Kerosene|Bitumen|Lubricating oil|Petroleum gas|It boils between petrol and diesel.
Methane is prepared in the laboratory by heating sodium ethanoate with|soda lime|conc. H₂SO₄|zinc|calcium carbide|CH₃COONa + NaOH → CH₄ + Na₂CO₃.
The products of cracking always include|an alkene or hydrogen|water|an acid|carbon(IV) oxide|There is not enough hydrogen for all products to be alkanes.
Which hydrocarbon has an octane number of 100?|2,2,4-trimethylpentane|Heptane|Hexane|Octane (straight chain)|Heptane is given 0.
Octane number of petrol is raised by|using more branched hydrocarbons|adding heptane|adding water|using straight chains|Branched chains burn more smoothly.
Which alkane is a liquid at room temperature?|Hexane|Propane|Ethane|Methane|Alkanes from C₅ to about C₁₇ are liquids.
As the number of carbon atoms in alkanes rises, the boiling point|rises|falls|stays the same|falls then rises|Forces between bigger molecules are stronger.
How many moles of oxygen burn one mole of propane fully?|5|3|4|7|C₃H₈ + 5O₂ → 3CO₂ + 4H₂O.
The poisonous gas formed when methane burns with too little air is|carbon(II) oxide|carbon(IV) oxide|nitrogen|hydrogen|Always burn gas in an open, airy place.
Biogas from animal waste is mainly|methane|ethane|propane|hydrogen|Bacteria produce it without air.
Which reaction do alkanes not undergo?|Addition|Combustion|Substitution|Cracking|They are saturated.`);
f('C29', `
The general formula of alkenes is|CₙH₂ₙ|CₙH₂ₙ₊₂|CₙH₂ₙ₋₂|CₙHₙ|They have one double bond.
Ethene is prepared by heating ethanol with excess|concentrated H₂SO₄|sodium hydroxide|calcium oxide|zinc|The acid removes water at about 170°C.
Ethene with hydrogen and a nickel catalyst gives|ethane|ethyne|ethanol|methane|This is addition of hydrogen.
Many ethene molecules join to form|polyethene|PVC|nylon|glucose|This is addition polymerisation.
Acidified KMnO₄ with an alkene changes from|purple to colourless|colourless to purple|orange to green|blue to red|The alkene is oxidised.
The bond between the carbon atoms in ethyne is|triple|double|single|ionic|HC≡CH.
Propene reacts with HBr to give mainly|2-bromopropane|1-bromopropane|propane|1,2-dibromopropane|H goes to the carbon with more H atoms.
Which gas is used to ripen fruit?|Ethene|Ethane|Methane|Ethyne|It is a natural plant hormone.
How many moles of hydrogen change one mole of ethyne to ethane?|2|1|3|4|C₂H₂ + 2H₂ → C₂H₆.
The molecular formula of benzene is|C₆H₆|C₆H₁₂|C₆H₁₄|C₇H₈|C₇H₈ is methylbenzene.
Bromine water stays brown when shaken with|ethane|ethene|ethyne|propene|Ethane is saturated.
The addition of bromine to ethene gives|1,2-dibromoethane|bromoethane|1,1-dibromoethane|dibromomethane|One Br joins each carbon.`);
f('C30', `
The general formula of alkanols is|CₙH₂ₙ₊₁OH|CₙH₂ₙ₊₁COOH|CₙH₂ₙ₊₂|CₙH₂ₙO|Ethanol is C₂H₅OH.
Which alkanol is poisonous and can cause blindness?|Methanol|Ethanol|Glycerol|Propan-1-ol|It must never be drunk.
Ethanol mixes with water because it|forms hydrogen bonds with water|is a hydrocarbon|is ionic|is less dense|The –OH group takes part.
The enzyme that changes glucose to ethanol is|zymase|diastase|maltase|invertase|It comes from yeast.
Propan-2-ol is a|secondary alkanol|primary alkanol|tertiary alkanol|dihydric alkanol|The –OH carbon is joined to two other carbons.
Which alkanol turns Lucas reagent cloudy at once?|2-methylpropan-2-ol|Ethanol|Propan-1-ol|Methanol|Tertiary alkanols react fastest.
Ethane-1,2-diol is a|dihydric alkanol|trihydric alkanol|monohydric alkanol|tertiary alkanol|It has two –OH groups.
The first oxidation product of ethanol is|ethanal|ethanoic acid|ethene|ethane|More oxidation then gives ethanoic acid.
Gas given off in fermentation is|carbon(IV) oxide|oxygen|hydrogen|methane|C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂.
How many isomeric alkanols have the formula C₃H₇OH?|2|1|3|4|Propan-1-ol and propan-2-ol.
Ethanol is made in industry from steam and|ethene|ethane|ethyne|methane|C₂H₄ + H₂O → C₂H₅OH.
Which is a use of ethanol?|Solvent and fuel|Fertiliser|Bleach|Drying agent for ammonia|It is also used in drinks and in making perfumes.`);
f('C31', `
The name of CH₃CHO is|ethanal|ethanol|ethanoic acid|propanone|It has two carbons and a –CHO group.
Which reagent shows a C=O group in both alkanals and alkanones?|2,4-dinitrophenylhydrazine|Tollens' reagent|Fehling's solution|Bromine water|It gives a yellow or orange precipitate.
Oxidation of ethanal gives|ethanoic acid|ethanol|ethene|propanone|–CHO becomes –COOH.
Reduction of propanone gives|propan-2-ol|propan-1-ol|propanal|propanoic acid|Alkanones give secondary alkanols.
Which is not oxidised by Fehling's solution?|Propanone|Ethanal|Methanal|Propanal|Alkanones do not reduce Fehling's solution.
Methanal solution (formalin) is used to|preserve biological specimens|bleach clothes|make soap|purify water for drinking|It kills bacteria.
CH₃NH₂ is called|methylamine|ethylamine|methanamide|ammonia|It is a primary amine.
Amines are bases because the nitrogen atom|has a lone pair of electrons|has no electrons|is a metal|gives out H⁺|It can accept a proton.
Propanal and propanone are|isomers|isotopes|allotropes|polymers|Both are C₃H₆O.
Which is commonly used to remove nail polish?|Propanone|Ethanal|Methylamine|Glycerol|It is a good solvent.
(CH₃)₂NH is a|secondary amine|primary amine|tertiary amine|amide|Two carbon groups are joined to nitrogen.
Oxidation of propan-2-ol gives|propanone|propanal|propanoic acid|propene|A secondary alkanol gives an alkanone.`);
f('C32', `
The functional group of alkanoic acids is|–COOH|–CHO|–OH|–COO–|–COO– is the ester group.
The catalyst for making an ester is|concentrated H₂SO₄|nickel|iron|sodium hydroxide|It also removes water.
The acid found in vinegar is|ethanoic acid|methanoic acid|citric acid|tetraoxosulphate(VI) acid|Vinegar is a dilute solution of it.
Methanol and ethanoic acid react to give|methyl ethanoate|ethyl methanoate|ethyl ethanoate|methyl methanoate|The alkanol part is named first.
Fats and oils are esters of|glycerol|ethanol|methanol|glucose|Glycerol is propane-1,2,3-triol.
Common salt is added in soap making to|bring the soap out of solution|make it smell nice|neutralise acid|colour the soap|This is called salting out.
The by-product of soap making is|glycerol|ethanol|glucose|ethanoic acid|Fat + alkali → soap + glycerol.
Vegetable oils are changed to margarine by adding|hydrogen|oxygen|chlorine|water|The catalyst is nickel.
The acid found in ant stings is|methanoic acid|ethanoic acid|citric acid|lactic acid|HCOOH.
Which part of a soap molecule dissolves in grease?|The long hydrocarbon tail|The –COO⁻ end|The sodium ion|The water|The charged end dissolves in water.
Oils are liquid at room temperature because they|have more double bonds than fats|have no carbon|are not esters|contain water|Double bonds stop the chains from packing closely.
Ethanoic acid is a weak acid because it|ionises only partly in water|is dilute|has no hydrogen|is a gas|CH₃COOH ⇌ CH₃COO⁻ + H⁺.`);
f('C33', `
Which sugar does not reduce Fehling's solution?|Sucrose|Glucose|Fructose|Maltose|It has no free reducing group.
Starch is a polymer of|glucose|amino acids|ethene|glycerol|Cellulose is also made from glucose.
The bond that joins amino acids in a protein is the|peptide bond|ester bond|ionic bond|hydrogen bond only|–CONH–.
Proteins give a violet colour with|biuret reagent|iodine|Fehling's solution|bromine water|It tests for peptide bonds.
Which element is found in proteins but not in carbohydrates?|Nitrogen|Carbon|Hydrogen|Oxygen|It is in the –NH₂ group.
Which is a condensation polymer?|Terylene|Polyethene|PVC|Polystyrene|Water is lost as it forms.
Which plastic is thermosetting?|Bakelite|Polyethene|PVC|Polystyrene|It does not soften when heated again.
The monomer of natural rubber is|isoprene|ethene|chloroethene|glucose|Its name is 2-methylbuta-1,3-diene.
The monomer of PVC is|chloroethene|ethene|propene|phenylethene|PVC is polyvinyl chloride.
Amino acids are amphoteric because they have|both –NH₂ and –COOH groups|only –NH₂ groups|only –COOH groups|metal ions|One group is basic and the other is acidic.
The enzyme that changes starch to maltose is|diastase|zymase|maltase|pepsin|Maltase then changes maltose to glucose.
The general formula of most carbohydrates is|Cₓ(H₂O)ᵧ|CₙH₂ₙ₊₂|CₙH₂ₙ|CₙHₙ|Hydrogen and oxygen are in the ratio 2 : 1.`);
f('C34', `
Which of these is a fine chemical?|Aspirin|Sodium hydroxide|Ammonia|Tetraoxosulphate(VI) acid|It is made in small amounts at high purity.
Gypsum is added to cement to|slow down its setting|colour it|make it lighter|make it burn|This gives time for mixing and laying.
Which raw material is used in making ceramics?|Clay|Crude oil|Salt|Coal|Kaolin is a pure form of clay.
Which is a petrochemical product?|Plastic|Cement|Glass|Common salt|It comes from crude oil or natural gas.
A good place for an iron and steel industry is near|iron ore, coal and transport|a beach only|a forest|a desert|These are heavy to move.
Which industry uses the contact process?|Tetraoxosulphate(VI) acid industry|Soap industry|Glass industry|Cement industry|The Haber process is for ammonia.
Which product is made with the help of microorganisms?|Antibiotics|Steel|Glass|Cement|Penicillin comes from a mould.
Which of these is a problem caused by chemical industries?|Pollution|More jobs|More goods|Better roads|Waste must be treated before it is released.
Which Nigerian raw material is used to make soap?|Palm oil|Limestone|Tin ore|Clay|It is boiled with alkali.
Which main raw materials supply hydrogen and nitrogen for the ammonia industry?|Natural gas and air|Water and coal ash|Limestone and salt|Crude oil and sand|Hydrogen comes from methane and nitrogen from air.
Heavy chemicals are chemicals that are|made in large amounts|very dense|poisonous|made only in laboratories|H₂SO₄ and NaOH are examples.
Fertilisers mainly supply plants with|nitrogen, phosphorus and potassium|carbon, iron and gold|oxygen, neon and argon|sodium, lead and tin|These are called N, P and K.`);
})();
