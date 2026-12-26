import { BullModule } from '@nestjs/bullmq';
import { Global, Module, OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { queueNameList } from './common.js';


@Global()
@Module({
    imports: [
        BullModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                connection: {
                    host: config.getOrThrow<string>('redis.host'),
                    port: config.getOrThrow<number>('redis.port'),
                    password: config.get<string>('redis.password')
                }
            })
        }),
        BullModule.registerQueue(
            {
                name: queueNameList.email
            },

        ),
    ],
    exports: [BullModule]
})
export class QueuesModule implements OnModuleInit {
    host: string;
    port: number;
    password: string | undefined;
    constructor(private readonly config: ConfigService) { }


    async onModuleInit() {
        this.host = this.config.getOrThrow<string>("redis.host")
        this.port = this.config.getOrThrow<number>('redis.port')
        this.password = this.config.get<string>('redis.password')


        const redis = new Redis({
            host: this.host,
            port: this.port,
            password: this.password,
            lazyConnect: true,
            connectTimeout: 5000,
            commandTimeout: 5000,
            retryStrategy: () => null,
        })
        try {

            await redis.connect();
            const response = await redis.ping();


            if (response == "PONG") {
                console.log('Redis connected successfully')
            }
        } catch (err) {
            console.log(`Redis connection failed`, err)
            await redis.disconnect();
            throw new ServiceUnavailableException("Redis service is unavailable.")
        }

    }
}
