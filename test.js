const playBoard = document.querySelector(".play-board");
const scoreElement = document.querySelector(".score");
const highScoreElement = document.querySelector(".high-score");
const controls = document.querySelectorAll(".controls i"); // Подходит для любого тега иконки

let gameOver = false;
let foodX, foodY;
let snakeX = 5, snakeY = 10;
let velocityX = 0, velocityY = 0;
let snakeBody = [];
let setIntervalId;
let score = 0;
let highScore = localStorage.getItem("high-score") || 0;
highScoreElement.innerText = `High Score: ${highScore}`;

// Генерация еды с проверкой, чтобы она не появилась внутри змейки
const changeFoodPosition = () => {
    foodX = Math.floor(Math.random() * 30) + 1;
    foodY = Math.floor(Math.random() * 30) + 1;

    // Если еда попала на тело или голову змейки — перегенерируем
    const isOnSnake = snakeBody.some(segment => segment[0] === foodX && segment[1] === foodY);
    if ((snakeX === foodX && snakeY === foodY) || isOnSnake) {
        changeFoodPosition();
    }
}

const changeDirection = (e) => {
    // Запрет разворота на 180 градусов
    if(e.key === "ArrowUp" && velocityY !== 1){
        velocityX = 0;
        velocityY = -1;
    } else if(e.key === "ArrowDown" && velocityY !== -1){
        velocityX = 0;
        velocityY = 1;
    } else if(e.key === "ArrowLeft" && velocityX !== 1){
        velocityX = -1;
        velocityY = 0;
    } else if(e.key === "ArrowRight" && velocityX !== -1){
        velocityX = 1;
        velocityY = 0;
    }
}

// Привязка кнопок управления для мобильных устройств
controls.forEach(key => {
    const handlePress = (e) => {
        e.preventDefault(); // Предотвращает зум и скролл при тапе
        changeDirection({ key: key.dataset.key });
    };

    key.addEventListener("click", handlePress);
    key.addEventListener("touchstart", handlePress, { passive: false });
});

const handleGameOver = () => {
    clearInterval(setIntervalId);
    alert("Game Over! Press OK to replay...");
    location.reload();
}

const initGame = () => {
    if(gameOver) return handleGameOver();

    let htmlMarkup = `<div class="food" style="grid-area: ${foodY} / ${foodX}"></div>`;
     
    // Поедание еды
    if(snakeX === foodX && snakeY === foodY){
        changeFoodPosition();
        snakeBody.push([foodX, foodY]);
        score++;

        highScore = score >= highScore ? score : highScore;
        localStorage.setItem("high-score", highScore);
        scoreElement.innerText = `Score: ${score}`;
        highScoreElement.innerText = `High Score: ${highScore}`;
    }
        
    // Сдвиг сегментов тела
    for (let i = snakeBody.length - 1; i > 0; i--) {
        snakeBody[i] = snakeBody[i - 1];
    } 
    snakeBody[0] = [snakeX, snakeY];

    snakeX += velocityX;
    snakeY += velocityY;

    // Столкновение со стенами
    if(snakeX <= 0 || snakeX > 30 || snakeY <= 0 || snakeY > 30){
        gameOver = true;
    }

    // Отрисовка змейки и проверка столкновения с собой
    for(let i = 0; i < snakeBody.length; i++){
        htmlMarkup += `<div class="head" style="grid-area: ${snakeBody[i][1]} / ${snakeBody[i][0]}"></div>`;
        
        if(i !== 0 && snakeX === snakeBody[i][0] && snakeY === snakeBody[i][1]){
            gameOver = true;
        }
    }
    playBoard.innerHTML = htmlMarkup;
}

changeFoodPosition();
setIntervalId = setInterval(initGame, 120);
document.addEventListener("keydown", changeDirection);