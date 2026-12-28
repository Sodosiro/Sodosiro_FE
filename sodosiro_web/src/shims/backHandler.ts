type Handler = () => boolean | null | undefined;

const handlers: Handler[] = [];

/** 브라우저 뒤로가기를 앱의 하드웨어 뒤로가기처럼 처리한다. (호출부: expo-router.tsx) */
export const BackHandler = {
  addEventListener(_event: "hardwareBackPress", handler: Handler) {
    handlers.push(handler);
    return {
      remove() {
        const index = handlers.lastIndexOf(handler);
        if (index >= 0) handlers.splice(index, 1);
      },
    };
  },
};

/** 나중에 등록된 핸들러부터 실행하고, 하나라도 처리하면 true */
export const runBackHandlers = () =>
  [...handlers].reverse().some((handler) => handler());
