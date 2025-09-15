"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const amqplib_1 = __importDefault(require("amqplib"));
const rabbitMQ_URl = process.env.RABBITMQ_URL;
const queue = "numbers";
const startConsumer = async () => {
    const connection = await amqplib_1.default.connect(rabbitMQ_URl);
    const channel = await connection.createChannel();
    await channel.assertQueue("numbers", { durable: true });
    console.log("Consumer started ...");
    const processData = (message) => {
        if (!message)
            return;
        const data = JSON.parse(message.content.toString());
        console.log(data);
        const num = data.value;
        if (isNaN(num)) {
            console.error("Invalid message:", message.content.toString());
            return;
        }
        const square = num * num;
        const cube = square * num;
        console.log(`Square of the number ${num} is : ${square} \n Cube of the Number ${num} is : ${cube} `);
        // channel.ack(message);
    };
    const data = await channel.consume(queue, processData, { noAck: false });
    const cleanUp = async () => {
        await channel.close();
        await connection.close();
        process.exit(0);
    };
    process.on("SIGINT", cleanUp);
    process.on('SIGTERM', cleanUp);
};
try {
    startConsumer();
}
catch (error) {
    console.log("Error occured in consumer", error);
    process.exit(1);
}
//# sourceMappingURL=index.js.map