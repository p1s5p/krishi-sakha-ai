const { GoogleGenerativeAI } = require('@google/generative-ai');
const apiKey = "AIzaSyA4cUqL17D0khq1mTposngW6YngTJ4HrhE";
const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}

listModels();
