import os from "os";
import path from "path";
import { env } from "./envConfig";
function getDefaultPath(appName: string) {
    // 对于测试和开发环境，始终使用项目根目录
    if (env.isDevelopment || env.isTest) {
        return path.join(process.cwd(), appName);
    } else {
        return path.join(process.cwd(), appName);
        // const home = os.homedir();
        // switch (process.platform) {
        //     case "win32":
        //         return path.join(process.env.APPDATA || home, appName);
        //     case "darwin":
        //         return path.join(
        //             home,
        //             "Library",
        //             "Application Support",
        //             appName
        //         );
        //     case "linux":
        //         return path.join(home, ".local", "share", appName);
        //     default:
        //         return path.join(home, appName);
        // }
    }
}

const CommonPath = getDefaultPath(env.NAME);
const DatabasePath = path.join(CommonPath, "data.db");
const UploadPath = path.join(CommonPath, "uploads");

console.log('其他文件路径', CommonPath);

export { CommonPath, DatabasePath, UploadPath };
