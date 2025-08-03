import { collection, getDocs } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { db } from "./firebase-init.js";

let chartInstance;

async function loadResults() {
  try {
    const snapshot = await getDocs(collection(db, "votes"));
    const voteCounts = {};

    snapshot.forEach((doc) => {
      const data = doc.data();
      const name = data.name?.trim();
      const vote = data.vote?.trim().toLowerCase();

      if (name && vote === "yes") {
        voteCounts[name] = (voteCounts[name] || 0) + 1;
      }
    });

    if (Object.keys(voteCounts).length === 0) {
      document.getElementById("results").innerText = "No 'Yes' votes recorded yet.";
      return;
    }

    displayChart(voteCounts);
    displayWinner(voteCounts);
  } catch (error) {
    console.error("Error loading results:", error);
    document.getElementById("results").innerText = "Failed to load results.";
  }
}

function displayChart(counts) {
  const names = Object.keys(counts);
  const votes = Object.values(counts);

  const colors = names.map((_, i) => `hsl(${i * 50}, 70%, 55%)`);

  const ctx = document.getElementById("voteChart").getContext("2d");

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: names,
      datasets: [{
        label: "Yes Votes",
        data: votes,
        backgroundColor: colors,
        borderColor: "#fff",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom"
        },
        title: {
          display: true,
          text: "Yes Vote Distribution"
        }
      }
    }
  });
}

function displayWinner(counts) {
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const [winnerName, winnerVotes] = sorted[0];

  const resultBox = document.getElementById("results");
  resultBox.innerHTML = `<strong>Currently Leading:</strong> ${winnerName} (${winnerVotes} Yes votes)`;
}

loadResults();