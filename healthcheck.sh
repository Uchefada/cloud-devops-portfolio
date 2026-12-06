#!/bin/bash
echo "=== Checking honnnadoziechikezie.org Health ==="
date
echo "DNS IPs:"
dig honnnadoziechikezie.org +short
echo "HTTP Status:"
curl -sI https://honnnadoziechikezie.org | head -n 1
