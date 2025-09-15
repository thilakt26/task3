import amqp from 'amqplib'
import { timeStamp } from 'console';
import express from 'express'
import http from 'http'
import { Server } from 'socket.io';



const app = express();

const server = http.createServer(app)

const io = new Server(server ,{
    cors:{origin :"*"},
});




const rabbitMQ_URl = process.env.RABBITMQ_URL!

const queue = "numbers" ;
let calc : any;
export const startConsumer = async () =>{
 
    try { 
    const connection = await amqp.connect(rabbitMQ_URl)
    const channel = await connection.createChannel();
   

    await channel.assertQueue("numbers", {durable : true});
    

    console.log("Consumer started ...")

    const heavyTask = (num:number) =>{
        const start = Date.now();
        while(Date.now() - start < 1000) {}
        return num * num;

    }

    const processData = (message : amqp.ConsumeMessage | null)=>{
    if(!message) return ;
        let  data
    try {
      
         data = JSON.parse(message.content.toString())
        //  console.log("data inside process datta",data)
    } catch (error) {
            console.log("error in parsing the file ..." , error)
             channel.nack(message, false, false); 
           return ;
    }
    
    const num = data.value;

if (isNaN(num)) {
  console.error("Invalid message:", message.content.toString());
  channel.nack(message , false , false)

  return;
}



           const square = heavyTask(num);
            const resData = {num , square }

   io.emit("calculated" , resData );
   channel.ack(message);
    
     console.log(`Square of the number ${num} is : ${square}`)
    console.log("ack sent ..")
        
   
    
}

   await channel.consume(queue, processData , {noAck : false})


    const cleanUp = async ()=>{
        clearTimeout(calc)
        io.close()
        await channel.close();
        await connection.close();
        process.exit(0);
    }
    process.on("SIGINT", cleanUp );
    process.on('SIGTERM' , cleanUp);




   
    
} catch (  error : any) {
    console.log("Error occured in consumer" , error)
    process.exit(1);
    
}

}

server.listen(4001 , ()=>{
    console.log("Socket + consumer running on port 4001");
})

startConsumer();