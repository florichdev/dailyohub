import { Request, Response } from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const pingHost = async (req: Request, res: Response) => {
  try {
    const { host } = req.body;

    if (!host) {
      return res.status(400).json({ error: 'Хост не указан' });
    }

    // Валидация хоста (простая проверка)
    const hostRegex = /^[a-zA-Z0-9.-]+$/;
    if (!hostRegex.test(host)) {
      return res.status(400).json({ error: 'Некорректный формат хоста' });
    }

    // Определяем команду ping в зависимости от ОС
    const isWindows = process.platform === 'win32';
    const pingCommand = isWindows
      ? `ping -n 1 ${host}`
      : `ping -c 1 ${host}`;

    const startTime = Date.now();
    
    try {
      const { stdout } = await execAsync(pingCommand, { timeout: 5000 });
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // Парсим время из вывода ping
      let pingTime = responseTime;
      
      if (isWindows) {
        const match = stdout.match(/время[=<](\d+)/i);
        if (match) {
          pingTime = parseInt(match[1]);
        }
      } else {
        const match = stdout.match(/time=(\d+\.?\d*)/);
        if (match) {
          pingTime = Math.round(parseFloat(match[1]));
        }
      }

      res.json({
        success: true,
        host,
        ping: pingTime,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      // Хост недоступен
      res.json({
        success: false,
        host,
        ping: null,
        error: 'Хост недоступен',
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('Ping error:', error);
    res.status(500).json({ error: 'Ошибка при выполнении ping' });
  }
};
