// k6/baseline.js

import http from 'k6/http';
import { check, sleep } from 'k6';


export const options = {
vus: 50,
duration: '30s',
thresholds: {
http_req_failed: ['rate<0.01'],
http_req_duration: ['p(95)<150'],
},
};


export default function () {
const res = http.get('http://localhost:3000/ping');
check(res, { 'status 200': r => r.status === 200 });
sleep(0.1);
}
