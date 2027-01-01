      X=SECS(2160,24)
      WRITE (3,10) X
   10 FORMAT (1X,F7.2,' SEC')
      STOP
      END
      REAL FUNCTION SECS(N,K)
      SECS=FLOAT(N)/FLOAT(K)
      RETURN
      END
