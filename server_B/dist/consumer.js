"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startConsumer = void 0;
const amqplib_1 = __importDefault(require("amqplib"));
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: { origin: "*" },
});
const rabbitMQ_URl = process.env.RABBITMQ_URL;
const queue = "numbers";
let calc;
const startConsumer = async () => {
    try {
        const connection = await amqplib_1.default.connect(rabbitMQ_URl);
        const channel = await connection.createChannel();
        await channel.assertQueue("numbers", { durable: true });
        console.log("Consumer started ...");
        const heavyTask = (num) => {
            const start = Date.now();
            while (Date.now() - start < 1000) { }
            return num * num;
        };
        const processData = (message) => {
            if (!message)
                return;
            let data;
            try {
                data = JSON.parse(message.content.toString());
                //  console.log("data inside process datta",data)
            }
            catch (error) {
                console.log("error in parsing the file ...", error);
                channel.nack(message, false, false);
                return;
            }
            const num = data.value;
            if (isNaN(num)) {
                console.error("Invalid message:", message.content.toString());
                channel.nack(message, false, false);
                return;
            }
            const square = heavyTask(num);
            const resData = { num, square };
            io.emit("calculated", resData);
            channel.ack(message);
            console.log(`Square of the number ${num} is : ${square}`);
            console.log("ack sent ..");
        };
        await channel.consume(queue, processData, { noAck: false });
        const cleanUp = async () => {
            clearTimeout(calc);
            io.close();
            await channel.close();
            await connection.close();
            process.exit(0);
        };
        process.on("SIGINT", cleanUp);
        process.on('SIGTERM', cleanUp);
    }
    catch (error) {
        console.log("Error occured in consumer", error);
        process.exit(1);
    }
};
exports.startConsumer = startConsumer;
server.listen(4001, () => {
    console.log("Socket + consumer running on port 4001");
});
(0, exports.startConsumer)();
//# sourceMappingURL=consumer.js.map