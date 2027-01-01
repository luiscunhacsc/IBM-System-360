      N=120
      K=87
      P=100.0*FLOAT(K)/FLOAT(N)
      WRITE (3,10)
      WRITE (3,20) N,K,P
   10 FORMAT (1X,'SEATS  SOLD  PERCENT')
   20 FORMAT (1X,I4,2X,I4,3X,F6.2)
      STOP
      END
