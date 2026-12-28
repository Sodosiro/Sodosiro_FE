/**
 * 웹앱 화면 최대 폭(px). 화면 폭을 다루는 코드는 모두 이 값을 사용한다.
 * 반응형으로 전환할 때 이 제한과 global.css의 --app-width를 함께 조정한다.
 */
export const APP_MAX_WIDTH = 480;

export const getAppWidth = () => Math.min(window.innerWidth, APP_MAX_WIDTH);
