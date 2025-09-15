import amqplib from 'amqplib';

const rabbitMQ_URl = process.env.RABBITMQ_URL!

const queue = "numbers" ;


export const startProducer = async () =>{


    const connection = await amqplib.connect(rabbitMQ_URl);
    const channel = await connection.createChannel();


    await channel.assertQueue(queue, {durable : true})
    console.log("Producer started ....");

    const iv = setInterval (()=>{
        const value  = Math.floor(Math.random() * 100);
        const payload = JSON.stringify({value, timeStamp:Date.now()})
        
        channel.sendToQueue(queue, Buffer.from(payload), {persistent : true})

        console.log("sent the number" , payload);
       
        
    } , 1000)

    const cleanUp = async () =>{
        clearInterval(iv);
        await channel.close()
        await connection.close();
        process.exit(0);
    }

    process.on('SIGINT' , cleanUp);
    process.on('SIGTERM' , cleanUp);
}
    try{
        startProducer();
    }
catch(error : any){
    console.log("error in producer " , error);
    process.exit(1);
}




