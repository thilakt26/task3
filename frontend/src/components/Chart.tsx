import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import 'highcharts/themes/dark-blue'
import type { IpropsData } from "../utils/utils";



const Chart = (props : IpropsData) => {



  const options: Highcharts.Options = {
    title: {
      text: "Square of the number "
    },
  
   xAxis:{
    categories :props.numArr 
   },
    series: [
      {
        type: "spline",   
        data: props.squareArr,
        name: "Number"
      }
    ]
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};

export default Chart;
