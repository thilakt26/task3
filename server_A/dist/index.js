"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startProducer = void 0;
const amqplib_1 = __importDefault(require("amqplib"));
const rabbitMQ_URl = process.env.RABBITMQ_URL;
const queue = "numbers";
const startProducer = async () => {
    const connection = await amqplib_1.default.connect(rabbitMQ_URl);
    const channel = await connection.createChannel();
    await channel.assertQueue(queue, { durable: true });
    console.log("Producer started ....");
    const iv = setInterval(() => {
        const value = Math.floor(Math.random() * 1000);
        const payload = JSON.stringify({ value, timeStamp: Date.now() });
        channel.sendToQueue(queue, Buffer.from(payload), { persistent: true });
        console.log("sent the number", payload);
    }, 100);
    const cleanUp = async () => {
        clearInterval(iv);
        await channel.close();
        await connection.close();
        process.exit(0);
    };
    process.on('SIGINT', cleanUp);
    process.on('SIGTERM', cleanUp);
};
exports.startProducer = startProducer;
try {
    (0, exports.startProducer)();
}
catch (error) {
    console.log("error in producer ", error);
    process.exit(1);
}
//# sourceMappingURL=index.js.map