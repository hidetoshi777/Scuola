# pp.sh page : phone test a + b together
cd "$(dirname "$0")/.."; (timeout 58 python tools/play_p.py $1 phone a)& (timeout 58 python tools/play_p.py $1 phone b)& wait
