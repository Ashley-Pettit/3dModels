#!/bin/bash
curl -s --noproxy 127.0.0.1 -m 170 --data-binary @$2 http://127.0.0.1:$1/
