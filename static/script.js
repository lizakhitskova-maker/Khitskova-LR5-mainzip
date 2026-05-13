// To display predictions, this app has:
// 1. A video that shows a feed from the user's webcam
// 2. A canvas that appears over the video and shows predictions
// When the page loads, a user is asked to give webcam permission.
// After this happens, the model initializes and starts to make predictions
// On the first prediction, an initialiation step happens in detectFrame()
// to prepare the canvas on which predictions are displayed.
// блок глобальных переменных
var bounding_box_colors = {}; //это словарь, в котором хранятся цвета для каждого класса объектов, которые модель может обнаружить.

var user_confidence = 0.6; //это переменная, которая хранит минимальный уровень уверенности модели в предсказании, чтобы оно было отображено на экране.

// Update the colors in this list to set the bounding box colors
var color_choices = [
  "#C7FC00",
  "#FF00FF",
  "#8622FF",
  "#FE0056",
  "#00FFCE",
  "#FF8000",
  "#00B7EB",
  "#FFFF00",
  "#0E7AFE",
  "#FFABAB",
  "#0000FF",
  "#CCCCCC",
]; //это массив цветов, которые будут использоваться для отображения ограничивающих рамок объектов на экране.

var canvas_painted = false; //это переменная, которая указывает, была ли уже нарисована канвас для отображения предсказаний модели.
var canvas = document.getElementById("video_canvas"); //это элемент HTML, на котором будут отображаться предсказания модели.
var ctx = canvas.getContext("2d"); //это контекст рисования на канвасе.

const inferEngine = new inferencejs.InferenceEngine(); //это объект, который будет использоваться для запуска модели и получения предсказаний.
var modelWorkerId = null; //это идентификатор рабочего процесса, который будет использоваться для запуска модели и получения предсказаний.

// блок функции инференса кадров
function detectFrame() {
  // On first run, initialize a canvas
  // On all runs, run inference using a video frame
  // For each video frame, draw bounding boxes on the canvas
  if (!modelWorkerId) return requestAnimationFrame(detectFrame); //если модель еще не загружена, то функция завершает свою работу и запрашивает следующий кадр видео.

  inferEngine.infer(modelWorkerId, new inferencejs.CVImage(video)).then(function(predictions) { //запускается процесс инференса модели на текущем кадре видео.

    if (!canvas_painted) {
      var video_start = document.getElementById("video1"); //получается элемент HTML, который содержит видео с веб-камеры.

      canvas.top = video_start.top;
      canvas.left = video_start.left;
      canvas.style.top = video_start.top + "px";
      canvas.style.left = video_start.left + "px";
      canvas.style.position = "absolute";
      video_start.style.display = "block";
      canvas.style.display = "absolute";
      canvas_painted = true; //устанавливается флаг, что канвас уже нарисован.

      var loading = document.getElementById("loading"); //получается элемент HTML, который отображает сообщение о загрузке модели.
      loading.style.display = "none"; //скрывается сообщение о загрузке модели.
    }
    requestAnimationFrame(detectFrame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (video) {
      drawBoundingBoxes(predictions, ctx)
    }
  }); //если видео с веб-камеры доступно, то на канвасе рисуются ограничивающие рамки объектов, которые модель обнаружила на текущем кадре видео.
}
// блок функции отрисовки рамок
function drawBoundingBoxes(predictions, ctx) { //функция, которая рисует ограничивающие рамки объектов на канвасе.
  // For each prediction, choose or assign a bounding box color choice,
  // then apply the requisite scaling so bounding boxes appear exactly
  // around a prediction.

  // If you want to do anything with predictions, start from this function.
  // For example, you could display them on the web page, check off items on a list,
  // or store predictions somewhere.

  for (var i = 0; i < predictions.length; i++) {
    var confidence = predictions[i].confidence; //получается уровень уверенности модели в предсказании.

    console.log(user_confidence) //выводится значение переменной user_confidence в консоль браузера.

    if (confidence < user_confidence) {
      continue
    } //если уровень уверенности модели в предсказании меньше, чем значение переменной user_confidence, то цикл продолжается и переходит к следующему предсказанию.

    if (predictions[i].class in bounding_box_colors) {
      ctx.strokeStyle = bounding_box_colors[predictions[i].class];
    } else {
      var color =
        color_choices[Math.floor(Math.random() * color_choices.length)];
      ctx.strokeStyle = color;
      // remove color from choices
      color_choices.splice(color_choices.indexOf(color), 1); //если цвет для класса объектов еще не выбран, то выбирается случайный цвет из массива color_choices и удаляется из массива, чтобы он не использовался повторно.

      bounding_box_colors[predictions[i].class] = color; //цвет для класса объектов сохраняется в словаре bounding_box_colors.
    }

    var prediction = predictions[i]; //получается текущее предсказание модели.
    var x = prediction.bbox.x - prediction.bbox.width / 2; //вычисляются координаты ограничивающей рамки объекта на канвасе.
    var y = prediction.bbox.y - prediction.bbox.height / 2; //вычисляются координаты ограничивающей рамки объекта на канвасе.
    var width = prediction.bbox.width; //вычисляются координаты ограничивающей рамки объекта на канвасе.
    var height = prediction.bbox.height;

    ctx.rect(x, y, width, height);

    ctx.fillStyle = "rgba(0, 0, 0, 0)";
    ctx.fill();

    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = "4";
    ctx.strokeRect(x, y, width, height);
    ctx.font = "25px Arial";
    ctx.fillText(prediction.class + " " + Math.round(confidence * 100) + "%", x, y - 10);
  }
}
//блок запроса веб-камеры и запуска инференса
function webcamInference() {
  // Ask for webcam permissions, then run main application.
  var loading = document.getElementById("loading");
  loading.style.display = "block"; //показывается сообщение о загрузке модели.

  navigator.mediaDevices //запрашиваются разрешения на использование веб-камеры.
    .getUserMedia({ video: { facingMode: "environment" } })
    .then(function(stream) {
      video = document.createElement("video");
      video.srcObject = stream;
      video.id = "video1";

      // hide video until the web stream is ready
      video.style.display = "none"; //скрывается видео с веб-камеры, пока не будет готов поток видео.
      video.setAttribute("playsinline", "");

      document.getElementById("video_canvas").after(video);

      video.onloadedmetadata = function() {
        video.play(); //запускается воспроизведение видео с веб-камеры.
      }

      // on full load, set the video height and width
      video.onplay = function() {
        height = video.videoHeight;
        width = video.videoWidth; //получаются высота и ширина видео с веб-камеры.

        // scale down video by 0.75

        video.width = width;
        video.height = height;
        video.style.width = 640 + "px";
        video.style.height = 480 + "px";

        canvas.style.width = 640 + "px";
        canvas.style.height = 480 + "px";
        canvas.width = width;
        canvas.height = height;

        document.getElementById("video_canvas").style.display = "block";
      }; //устанавливаются размеры видео с веб-камеры и канваса для отображения предсказаний модели.

      ctx.scale(1, 1);

      // Load the Roboflow model using the publishable_key set in index.html
      // and the model name and version set at the top of this file
      // блок загрузки модели 
      inferEngine.startWorker(MODEL_NAME, MODEL_VERSION, publishable_key, [{ scoreThreshold: CONFIDENCE_THRESHOLD }]) //запускается процесс загрузки модели и получения предсказаний.
        .then((id) => {
          modelWorkerId = id; //получается идентификатор рабочего процесса, который будет использоваться для запуска модели и получения предсказаний.
          // Start inference
          detectFrame();
        });
    })
    .catch(function(err) {
      console.log(err); //если разрешения на использование веб-камеры не были получены, то выводится сообщение об ошибке в консоль браузера.
    });
}
// блок управления ползунком уверенности
function changeConfidence () {
  user_confidence = document.getElementById("confidence").value / 100; //функция, которая изменяет значение переменной user_confidence в зависимости от значения ползунка на веб-странице.
}

document.getElementById("confidence").addEventListener("input", changeConfidence); //добавляется обработчик события, который будет вызывать функцию changeConfidence при изменении значения ползунка на веб-странице.
// блок запуска приложения
webcamInference(); //запускается функция webcamInference, которая запрашивает разрешения на использование веб-камеры и запускает основное приложение.