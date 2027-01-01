      K=0
      DO 20 I=1,4
      K=K+I
      WRITE (3,10) I,K
   10 FORMAT (1X,I3,I5)
   20 CONTINUE
      STOP
      END
