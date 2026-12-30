// OCR class schedule: Tuesday classes, 29 Dec 2026 to 8 June 2027. t = topics taught, p = the paper to do that week [subject, paper, series], f = what the class is for when there are no new topics.
const OCR_PLAN = [
  {d:'2026-12-29', t:['B1','C1']}, {d:'2027-01-05', t:['P1','B2']}, {d:'2027-01-12', t:['C2','P2']},
  {d:'2027-01-19', t:['B3','C3'], p:['Biology',3,'June 2024']}, {d:'2027-01-26', t:['P3','P4'], p:['Chemistry',3,'June 2024']},
  {d:'2027-02-02', t:['B4','C4'], p:['Physics',3,'June 2024']}, {d:'2027-02-09', t:['P5','B5'], p:['Biology',3,'June 2023']},
  {d:'2027-02-16', t:['C5','P6'], p:['Chemistry',3,'June 2023']}, {d:'2027-02-23', t:['B6','C6'], p:['Physics',3,'June 2023']},
  {d:'2027-03-02', t:['P7','P8'], p:['Biology',4,'June 2024']}, {d:'2027-03-09', t:['B7'], f:'Go over Biology Paper 4, June 2024', p:['Chemistry',4,'June 2024']},
  {d:'2027-03-16', t:['C7'], f:'Go over Chemistry Paper 4, June 2024', p:['Physics',4,'June 2024']},
  {d:'2027-03-23', t:['P9'], f:'Go over Physics Paper 4, June 2024. Plan April and May', x:'The next paper in your weakest subject'},
  {d:'2027-03-30', t:[], f:'Catch-up: any topic that is still below 70%'},
  {d:'2027-04-06', t:[], f:'Weakest Paper 3 topics in all three subjects', p:['Biology',3,'June 2022']},
  {d:'2027-04-13', t:[], f:'Go over Biology Paper 3, June 2022. Six-mark practice on B1 to B3', p:['Chemistry',3,'June 2022']},
  {d:'2027-04-20', t:[], f:'Go over Chemistry Paper 3, June 2022. C3 calculations: moles, concentration, yield', p:['Physics',3,'June 2022']},
  {d:'2027-04-27', t:[], f:'Go over Physics Paper 3, June 2022. Recall test on the P1 to P4 equations', p:['Biology',3,'June 2019']},
  {d:'2027-05-04', t:[], f:'Biology Paper 3 final preparation. Go over June 2019, then quick-fire B1 to B3', p:['Chemistry',3,'June 2019']},
  {d:'2027-05-18', t:[], f:'Physics Paper 3 final preparation', p:['Physics',3,'June 2019']},
  {d:'2027-06-01', t:[], f:'Go over Biology Paper 4, June 2023. B4 to B6 and mixed six-mark questions', p:['Chemistry',4,'June 2023']},
  {d:'2027-06-08', t:[], f:'Biology Paper 4 final preparation. Go over Chemistry Paper 4, June 2023', p:['Physics',4,'June 2023']},
];
