const fs = require("fs");
const path = require("path");
const https = require("https");

const destDir = path.join(__dirname, "..", "public", "images", "destinations");
const hotelDir = path.join(__dirname, "..", "public", "images", "hotels");
fs.mkdirSync(destDir, { recursive: true });
fs.mkdirSync(hotelDir, { recursive: true });

const HEADERS = {
  "User-Agent": "ExploreTheWorldTravelApp/1.0 (https://localhost:8080; contact@exploretheworld.local)"
};

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: HEADERS }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchJson(res.headers.location).then(resolve).catch(reject);
      }
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`JSON parse error for ${url}: ${res.statusCode} ${data.slice(0, 120)}`));
        }
      });
    }).on("error", reject);
  });
}

function downloadFile(url, outPath) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: HEADERS }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, outPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const ct = res.headers["content-type"] || "";
      if (!ct.startsWith("image/")) {
        return reject(new Error(`Not an image (${ct}) for ${url}`));
      }
      const file = fs.createWriteStream(outPath);
      res.pipe(file);
      file.on("finish", () => {
        file.close(() => {
          const stat = fs.statSync(outPath);
          if (stat.size < 5000) {
            fs.unlinkSync(outPath);
            return reject(new Error(`Image too small (${stat.size} bytes)`));
          }
          resolve(stat.size);
        });
      });
    }).on("error", reject);
  });
}

async function getWikiImage(wikiTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`;
  const data = await fetchJson(url);
  if (data.thumbnail && data.thumbnail.source) {
    return data.thumbnail.source;
  }
  if (data.originalimage && data.originalimage.source) {
    return data.originalimage.source;
  }
  return null;
}

async function searchCommonsImage(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1000&format=json`;
  const data = await fetchJson(url);
  if (!data.query || !data.query.pages) return null;
  const pages = Object.values(data.query.pages);
  for (const p of pages) {
    const info = p.imageinfo && p.imageinfo[0];
    if (!info) continue;
    if (info.mime && (info.mime === "image/jpeg" || info.mime === "image/png" || info.mime === "image/webp")) {
      if (info.width >= 600 && info.height >= 400) {
        return info.thumburl || info.url;
      }
    }
  }
  return null;
}

const destinations = [
  { key: "goa", wiki: ["Palolem_Beach", "Baga_Beach", "Goa"], search: "Palolem Beach Goa sunset" },
  { key: "manali", wiki: ["Manali,_Himachal_Pradesh", "Solang_Valley"], search: "Manali Himachal Pradesh mountains" },
  { key: "ladakh", wiki: ["Pangong_Tso", "Leh"], search: "Pangong Lake Ladakh" },
  { key: "jaipur", wiki: ["Hawa_Mahal", "Amber_Fort"], search: "Hawa Mahal Jaipur" },
  { key: "udaipur", wiki: ["Lake_Pichola", "City_Palace,_Udaipur"], search: "Lake Pichola Udaipur" },
  { key: "agra", wiki: ["Taj_Mahal"], search: "Taj Mahal Agra" },
  { key: "munnar", wiki: ["Munnar"], search: "Munnar tea plantation Kerala" },
  { key: "jaisalmer", wiki: ["Jaisalmer_Fort", "Thar_Desert"], search: "Jaisalmer Fort Rajasthan" },
  { key: "rishikesh", wiki: ["Lakshman_Jhula", "Rishikesh"], search: "Rishikesh Ganga" },
  { key: "andaman", wiki: ["Radhanagar_Beach", "Swaraj_Dweep"], search: "Radhanagar Beach Havelock Andaman" },
  { key: "gulmarg", wiki: ["Gulmarg", "Gulmarg_Gondola"], search: "Gulmarg snow Kashmir" },
  { key: "mumbai", wiki: ["Gateway_of_India", "Marine_Drive,_Mumbai"], search: "Gateway of India Mumbai" },
  { key: "delhi", wiki: ["India_Gate", "Humayun's_Tomb"], search: "India Gate New Delhi" },
  { key: "dubai", wiki: ["Burj_Khalifa", "Dubai_Marina"], search: "Dubai skyline Burj Khalifa" },
  { key: "bali", wiki: ["Tanah_Lot", "Ubud"], search: "Tanah Lot Bali" },
  { key: "paris", wiki: ["Eiffel_Tower"], search: "Eiffel Tower Paris" },
  { key: "santorini", wiki: ["Oia,_Greece", "Santorini"], search: "Oia Santorini caldera" },
  { key: "zermatt", wiki: ["Matterhorn", "Zermatt"], search: "Zermatt Matterhorn Switzerland" },
  { key: "singapore", wiki: ["Gardens_by_the_Bay", "Singapore"], search: "Singapore Marina Bay skyline" }
];

const hotels = [
  { key: "taj-lake-palace", wiki: ["Taj_Lake_Palace"], search: "Taj Lake Palace Udaipur" },
  { key: "rambagh-palace", wiki: ["Rambagh_Palace"], search: "Rambagh Palace Jaipur" },
  { key: "oberoi-amarvilas", wiki: ["Taj_Falaknuma_Palace", "The_Oberoi,_New_Delhi"], search: "Oberoi Amarvilas Agra" },
  { key: "taj-mahal-palace", wiki: ["The_Taj_Mahal_Palace_Hotel"], search: "Taj Mahal Palace Hotel Mumbai" },
  { key: "imperial-delhi", wiki: ["The_Imperial,_New_Delhi"], search: "Imperial Hotel New Delhi" },
  { key: "umaid-bhawan", wiki: ["Umaid_Bhawan_Palace"], search: "Umaid Bhawan Palace Jodhpur" },
  { key: "wildflower-hall", wiki: ["Chail_Palace", "Shimla"], search: "Wildflower Hall Shimla" },
  { key: "taj-fort-aguada", wiki: ["Fort_Aguada"], search: "Fort Aguada Goa resort" },
  { key: "burj-al-arab", wiki: ["Burj_Al_Arab"], search: "Burj Al Arab Dubai" },
  { key: "atlantis-palm", wiki: ["Atlantis,_The_Palm"], search: "Atlantis The Palm Dubai" },
  { key: "marina-bay-sands", wiki: ["Marina_Bay_Sands"], search: "Marina Bay Sands Singapore" },
  { key: "ritz-paris", wiki: ["Hôtel_Ritz_Paris"], search: "Hotel Ritz Paris" },
  { key: "badrutts-palace", wiki: ["Badrutt's_Palace_Hotel"], search: "Badrutts Palace Hotel St Moritz" },
  { key: "fairmont-banff", wiki: ["Fairmont_Banff_Springs"], search: "Fairmont Banff Springs" },
  { key: "raffles-singapore", wiki: ["Raffles_Hotel"], search: "Raffles Hotel Singapore" },
  { key: "savoy-london", wiki: ["Savoy_Hotel"], search: "Savoy Hotel London" },
  { key: "kumarakom-resort", wiki: ["Kumarakom", "Vembanad"], search: "Kumarakom Kerala backwaters resort" },
  { key: "jaisalmer-desert-camp", wiki: ["Thar_Desert"], search: "Sam Sand Dunes Jaisalmer desert" },
  { key: "havelock-resort", wiki: ["Swaraj_Dweep"], search: "Havelock Island beach Andaman" },
  { key: "gulmarg-resort", wiki: ["Gulmarg_Gondola"], search: "Gulmarg Kashmir winter resort" },
  { key: "manali-chalet", wiki: ["Manali,_Himachal_Pradesh"], search: "Manali resort hotel Himachal" },
  { key: "rishikesh-retreat", wiki: ["Parmarth_Niketan", "Rishikesh"], search: "Rishikesh Ganges retreat" },
  { key: "bali-ubud-resort", wiki: ["Ubud", "Hanging_Gardens_of_Bali"], search: "Ubud Bali resort swimming pool" },
  { key: "santorini-cliff-hotel", wiki: ["Oia,_Greece"], search: "Santorini hotel pool caldera view" }
];

async function resolveAndDownload(items, targetDir) {
  const results = {};
  for (const item of items) {
    const outPath = path.join(targetDir, `${item.key}.jpg`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
      results[item.key] = "cached";
      continue;
    }
    let imgUrl = null;
    for (const w of item.wiki) {
      try {
        imgUrl = await getWikiImage(w);
        if (imgUrl) break;
      } catch (e) {}
    }
    if (!imgUrl && item.search) {
      try {
        imgUrl = await searchCommonsImage(item.search);
      } catch (e) {}
    }
    if (!imgUrl) {
      console.log(`MISS: ${item.key}`);
      continue;
    }
    try {
      const size = await downloadFile(imgUrl, outPath);
      console.log(`OK ${item.key}: ${(size / 1024).toFixed(1)} KB <- ${imgUrl}`);
      results[item.key] = imgUrl;
    } catch (e) {
      console.log(`ERR ${item.key} (${imgUrl}): ${e.message}`);
      // fallback to commons search if wiki failed
      if (item.search) {
        try {
          const fallbackUrl = await searchCommonsImage(item.search);
          if (fallbackUrl) {
            const size = await downloadFile(fallbackUrl, outPath);
            console.log(`OK (fallback) ${item.key}: ${(size / 1024).toFixed(1)} KB <- ${fallbackUrl}`);
            results[item.key] = fallbackUrl;
          }
        } catch (e2) {
          console.log(`ERR fallback ${item.key}: ${e2.message}`);
        }
      }
    }
    // polite 150ms delay
    await new Promise((r) => setTimeout(r, 150));
  }
  return results;
}

(async () => {
  console.log("=== Fetching Real Destination Photos ===");
  await resolveAndDownload(destinations, destDir);
  console.log("=== Fetching Real Hotel Photos ===");
  await resolveAndDownload(hotels, hotelDir);
  console.log("Done!");
})();
