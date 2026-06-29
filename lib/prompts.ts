export const PROMPTS = {
  academic: `
Act as a university professor. Looking at this image, provide:
- objects present
- educational context
- one constructive feedback
Return in JSON format:
{
  "objects": [],
  "context": "",
  "feedback": ""
}
`,

  safety: `
Act as a workplace safety inspector. Analyze the image for:
- visible hazards
- risks
- safety concerns
If none, say "No hazards found".

Return JSON:
{
  "hazards": [],
  "risk_level": "",
  "notes": ""
}
`,

  inventory: `
Act as an asset management clerk. List all visible items clearly.

Return JSON:
{
  "items": []
}
`,
};
