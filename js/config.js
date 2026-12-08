/*
  Site settings.
  desmosApiKey: the value below is Desmos's public demo key, which is only meant for trying things out.
  Replace it with the free key Desmos sends you.
*/
window.OST_CONFIG = {
  desmosApiKey: "dcb31709b452b1cf9dc26972add0fda6",
  desmosVersion: "v1.9",

  // Google Sheet web app URL that receives results (see google-sheet/SETUP-GOOGLE-SHEET.md).
  // Paste the URL between the quotes. Leave it empty and results only show on the student's screen.
  resultsUrl: "https://script.google.com/macros/s/AKfycbyWXmzFgdhltdj7U5rhtX3b6YhnnYSKwYcweKXYKo2tYZjoKgIPTowR9boRJNZNC193/exec",

  // Class periods students pick from on the start screen. Edit to match your schedule.
  periods: ["Period 1", "Period 2", "Period 3", "Period 4", "Period 5", "Period 6", "Period 7", "Period 8"]
};
