import { GoogleGenAI } from "@google/genai";

let ai = null;
try {
  // Use a fallback string if undefined so the app doesn't crash on Vercel deployment
  ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "missing_key" });
} catch (e) {
  console.warn("Failed to initialize GoogleGenAI", e);
}
const GEMINI_MODEL = "gemini-2.5-flash";

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Function to fetch real places from Overpass API (OpenStreetMap)
const fetchRealPlaces = async (lat, lng, radiusMeters) => {
  const query = `
    [out:json];
    (
      node["amenity"="hospital"](around:${radiusMeters}, ${lat}, ${lng});
      node["amenity"="university"](around:${radiusMeters}, ${lat}, ${lng});
      node["office"="government"](around:${radiusMeters}, ${lat}, ${lng});
      node["shop"](around:${radiusMeters}, ${lat}, ${lng});
      node["office"="company"](around:${radiusMeters}, ${lat}, ${lng});
      node["landuse"="residential"](around:${radiusMeters}, ${lat}, ${lng});
      node["amenity"="school"](around:${radiusMeters}, ${lat}, ${lng});
    );
    out 30;
  `;

  const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error("Overpass API failed");
  const data = await response.json();

  return data.elements.map((el, index) => {
    let category = "Corporate";
    if (el.tags.amenity === "hospital") category = "Hospitality";
    else if (el.tags.amenity === "university" || el.tags.amenity === "school") category = "Education";
    else if (el.tags.office === "government") category = "Government";
    else if (el.tags.shop) category = "Merchant";
    else if (el.tags.landuse === "residential") category = "SME"; // We can group residential into SME

    const distance = haversineKm(lat, lng, el.lat, el.lon);

    return {
      id: `ai-real-${index}-${Date.now()}`,
      name: el.tags.name || "Institusi Tanpa Nama",
      category: category,
      address: el.tags["addr:street"] || el.tags["addr:city"] || "Area sekitar koordinat",
      coordinates: { lat: el.lat, lng: el.lon },
      distance: Math.round(distance * 10) / 10,
      source: "AI Real Data (OSM)",
    };
  })
    .filter(item => item.name !== "Institusi Tanpa Nama")
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);
};

export const fetchAIPotentials = async (lat, lng, radiusKm) => {
  const radiusMeters = radiusKm > 0 ? radiusKm * 1000 : 3000;
  let realPlaces = [];
  try {
    realPlaces = await fetchRealPlaces(lat, lng, radiusMeters);
  } catch (osmError) {
    console.error("Failed to fetch OSM:", osmError);
    return []; // If OSM fails, return empty
  }

  if (realPlaces.length === 0) return [];

  const placesListStr = realPlaces.map(p => `- ${p.name} (${p.category})`).join("\\n");

  const prompt = `You are a Senior Business Development Analyst for Bank Mandiri.
Here are real institutions found around latitude ${lat}, longitude ${lng}:
${placesListStr}

Please evaluate each as a potential lead. Return strictly a JSON array (no markdown) in the exact same order as the list above.
Each object in the array MUST have:
- "potentialScore": A number from 0 to 100 indicating revenue/acquisition potential.
- "estimatedStatus": A short string guessing the status, e.g., "Mungkin dikuasai Bank BUMN lain", "Belum Terjamah", or "Kompetisi Tinggi".
- "businessFocus": Array of strings of suitable Mandiri products (e.g. ["Payroll", "KPR", "KSM", "QRIS", "Giro"]).
- "opportunityInsight": A short description of why this is a good prospect and strategy to approach them.`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const aiAnalysis = JSON.parse(response.text);

    // Merge OSM data with AI Analysis
    return realPlaces.map((place, index) => {
      const analysis = aiAnalysis[index] || {};
      return {
        ...place,
        potentialScore: analysis.potentialScore || Math.floor(Math.random() * 40) + 50,
        estimatedStatus: analysis.estimatedStatus || "Belum dievaluasi",
        businessFocus: analysis.businessFocus || ["Payroll", "CASA"],
        opportunityInsight: analysis.opportunityInsight || "Insight tidak tersedia."
      };
    });
  } catch (error) {
    console.error("Failed to fetch AI analysis:", error);
    
    // Fallback: merge with mock scores if API key is invalid
    return realPlaces.map((place) => ({
      ...place,
      potentialScore: Math.floor(Math.random() * 40) + 50, // 50-90
      estimatedStatus: "Mock Status: API Key invalid",
      businessFocus: ["Payroll", "KSM", "Giro"],
      opportunityInsight: `Institusi nyata (${place.category}) ditemukan. (Gemini API gagal, skor menggunakan mock data).`
    }));
  }
};

export const fetchNextBestAction = async (opportunity) => {
  const sortedLog = [...(opportunity.activityLog || [])].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const activitySummary = sortedLog.length > 0
    ? sortedLog.slice(0, 5).map(a => `- [${a.date}] ${a.activityType}: ${a.description}`).join("\n")
    : "Belum ada aktivitas tercatat.";

  const prompt = `You are a Senior Relationship Manager coach for Bank Mandiri.
Here is an acquisition opportunity:
- Name: ${opportunity.name}
- Category: ${opportunity.category}
- Current pipeline status: ${opportunity.status}
- Current business focus / products being offered: ${(opportunity.businessFocus || []).join(", ") || "Belum ditentukan"}

Recent activity log (most recent first):
${activitySummary}

Based on this, recommend the single most impactful next action for the assigned RM to take. Return strictly a JSON object (no markdown) with:
- "recommendedAction": A short, specific, actionable next step (in Bahasa Indonesia).
- "reasoning": A short explanation of why this action makes sense given the status and activity history (in Bahasa Indonesia).
- "suggestedProducts": Array of strings of Mandiri products to emphasize in this next action.`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const analysis = JSON.parse(response.text);
    return {
      recommendedAction: analysis.recommendedAction || "Jadwalkan follow-up dengan kontak utama.",
      reasoning: analysis.reasoning || "Insight tidak tersedia.",
      suggestedProducts: analysis.suggestedProducts || opportunity.businessFocus || []
    };
  } catch (error) {
    console.error("Failed to fetch next-best-action:", error);
    return {
      recommendedAction: "Jadwalkan follow-up dengan kontak utama.",
      reasoning: "Gemini API gagal dihubungi, menggunakan rekomendasi default berdasarkan status pipeline saat ini.",
      suggestedProducts: opportunity.businessFocus || []
    };
  }
};
