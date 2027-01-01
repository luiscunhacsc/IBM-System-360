      DO 20 I=2,8,2
      N=24*I
      WRITE (3,10) I,N
   10 FORMAT (1X,I3,I6)
   20 CONTINUE
      STOP
      END
