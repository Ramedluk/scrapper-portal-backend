import * as winston from 'winston';
import { WinstonModuleOptions } from 'nest-winston';

export const winstonConfig = async (): Promise<WinstonModuleOptions> => {
  const { SeqTransport } = await import('@datalust/winston-seq');

  return {
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.colorize(),
      winston.format.simple(),
    ),
    transports: [
      new winston.transports.Console(),
      new SeqTransport({
        serverUrl: 'http://localhost:5341',
        apiKey: '',
        onError: (err) => console.error('Seq logging error:', err),
      }),
    ],
  };
};
