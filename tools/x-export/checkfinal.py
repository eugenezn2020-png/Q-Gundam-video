import subprocess as sp,sys
for args in [['balanced.py','8000'],['verify3.py']]:sp.run([sys.executable,'-X','utf8','-u','tools/x-export/'+args[0],*args[1:]],check=True)
