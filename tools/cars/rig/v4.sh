# port tag which   : chase, front three-quarter from its right, side right, driver close
V='[[[-7,0.4,2.7],[1,0,1.0],42],[[4.4,-3.2,1.6],[0,0,0.8],36],[[0.3,-6.2,1.3],[0,0,0.85],42],[[2.0,-1.9,1.5],[0,-0.1,1.1],44]]'
sed "s/%W%/'$3'/" enter.js > /tmp/e-$2-$3.js; sed "s/%V%/$V/;s#%F%#/tmp/sh-$2-$3.jpg#" snap.js > /tmp/n-$2-$3.js
timeout 50 ./call.sh $1 /tmp/e-$2-$3.js | tr -d '\n ' | cut -c1-300; timeout 60 ./call.sh $1 /tmp/n-$2-$3.js; echo
