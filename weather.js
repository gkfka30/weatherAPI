//html 요소 가져오기
let input = document.querySelector("input");
let button = document.querySelector("#searchBtn");
let place = document.querySelector("#location");
let tempEls = document.querySelectorAll("li .temp");
let iconEls = document.querySelectorAll("li img");
let timeEls = document.querySelectorAll("li p");

//APIkey 가져오기 (openWeather.com)
let APIkey = "58f0ee8e2344e122fcaf9dcf4749b86f";

//현재 위치 기반으로 날씨 가져오기
getLocation();

function getLocation() {
  navigator.geolocation.getCurrentPosition(success);
}

async function success(position) {
  let lat = position.coords.latitude;
  let lon = position.coords.longitude;
  console.log(lat, lon);

  let response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${APIkey}&units=metric`
  );

  let data = await response.json();
  //   console.log(data);
  render(data);
}

//도시이름 검색
weather = async (cityname) => {
  let response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${cityname}&appid=${APIkey}&units=metric&lang=kr`
  );
  let data = await response.json();
  console.log(data);

  render(data);
};

button.addEventListener("click", () => {
  //   console.log("클릭");
  let city = input.value;
  //   console.log(city);
  input.value = "";
  weather(city);
});

input.addEventListener("keydown", (e) => {
  if (e.key == "Enter") {
    city = input.value;
    console.log(city);
    input.value = "";
    weather(city);
  }
});

//화면에 날씨정보 나타냄
function render(data) {
  console.log("render", data);
  place.textContent = data.city.name;

  //   console.log("temp개수", tempEls.length);

  //차트 만들기
  let temps = []; //온도
  let labels = []; //시간

  for (let i = 0; i < tempEls.length; i++) {
    //온도
    // console.log(data.list[i].main.temp);
    let temp = Math.round(data.list[i].main.temp);
    tempEls[i].textContent = `${temp}℃`;

    //아이콘
    let icon = data.list[i].weather[0].icon;
    console.log(icon);
    let iconUrl = `http://openweathermap.org/img/wn/${icon}.png`;
    iconEls[i].src = iconUrl;

    //시간
    let label = data.list[i].dt_txt.slice(11, 16);
    //11번째부터 16번째 이전까지
    console.log(label);
    timeEls[i].textContent = label;

    //온도를 temps 배열에 추가
    //시간을 labels 배열에 추가
    temps.push(temp);
    labels.push(label);
  }

  //그래프 함수 호출 (온도, 시간)
  drawChart(labels, temps);
}

let chart;

/**
 * Chart.js를 사용하여 시간별 온도 선 그래프를 그립니다.
 * @param {string[]} labels - X축에 표시될 시간 레이블 배열 (예: ["00:00", "03:00", ...])
 * @param {number[]} temps - 그래프에 표시될 온도 데이터 배열 (예: [15, 16, 17, ...])
 */
function drawChart(labels, temps) {
  let ctx = document.querySelector("#weatherChart").getContext("2d");

  // 기존 차트가 존재하면 파괴하여 메모리 누수를 방지하고 새 차트를 준비합니다.
  if (chart) {
    chart.destroy();
  }

  // 데이터의 최소/최대 온도를 기준으로 Y축 범위를 동적으로 설정합니다.
  // 실제 데이터의 min/max 값보다 조금 더 넓게 설정하여 그래프가 잘 보이도록 합니다.
  const minTemp = Math.min(...temps) - 2;
  const maxTemp = Math.max(...temps) + 2;

  // 그래프의 주요 색상 정의
  const mainColor = "rgba(0, 188, 212, 1)"; // 하늘색 (CSS에서 사용한 색상)
  const areaFillColor = "rgba(0, 188, 212, 0.1)"; // 연한 하늘색 채우기

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels, // X축: 시간
      datasets: [
        {
          label: "시간별 온도 (℃)",
          data: temps,
          // ✨ 스타일링 개선 시작 ✨
          backgroundColor: areaFillColor, // 선 아래 영역 채우기
          borderColor: mainColor, // 선 색상
          pointBackgroundColor: mainColor, // 데이터 포인트 점 색상
          pointBorderColor: "#fff", // 데이터 포인트 점 테두리 색상
          pointHoverBackgroundColor: "#ff9800", // 마우스 오버 시 점 색상
          pointHoverBorderColor: "#fff",
          pointRadius: 5, // 데이터 포인트 크기
          pointHoverRadius: 7, // 마우스 오버 시 데이터 포인트 크기
          borderWidth: 3, // 선 굵기
          tension: 0.4, // 선 곡률 (부드럽게)
          fill: true, // 선 아래 영역을 채움
          // ✨ 스타일링 개선 끝 ✨
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false, // CSS 크기에 맞게 조절되도록 설정
      plugins: {
        legend: {
          display: true,
          position: "top",
          labels: {
            color: "#333",
            font: {
              size: 14,
            },
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            label: function (context) {
              let label = context.dataset.label || "";
              if (label) {
                label += ": ";
              }
              if (context.parsed.y !== null) {
                label += context.parsed.y + "℃";
              }
              return label;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false, // X축 격자 숨기기
          },
          ticks: {
            color: "#666",
          },
        },
        y: {
          min: minTemp,
          max: maxTemp,
          ticks: {
            stepSize: 1, // 눈금 단위를 1로 세밀하게 조정
            color: "#666",
            callback: function (value) {
              return value + "℃"; // Y축 값에 '℃' 추가
            },
          },
          grid: {
            color: "rgba(0, 0, 0, 0.05)", // 연한 격자선
            borderDash: [5, 5], // 점선 격자
          },
          title: {
            display: true,
            text: "온도 (℃)",
            color: "#ff9800", // 주황색으로 강조
            font: {
              size: 14,
              weight: "bold",
            },
          },
        },
      },
    },
  });
}

// 변경할 배경색 목록
const colors = [
  "#F08080",
  "#98FB98",
  "#ADD8E6",
  "#FFB6C1",
  "#E6E6FA",
  "#B0E0E6",
];
let colorIndex = 0;

function changeBackgroundColor() {
  // body 요소의 배경색 변경
  document.body.style.backgroundColor = colors[colorIndex];

  // 다음 색상을 위해 인덱스 업데이트
  colorIndex++;

  // 배열의 끝에 도달하면 처음으로 돌아감
  if (colorIndex >= colors.length) {
    colorIndex = 0;
  }
}

// 2000 밀리초(2초)마다 changeBackgroundColor 함수 실행
setInterval(changeBackgroundColor, 2000);
