      INTEGER TIME(3)
      TIME(1)=21
      TIME(2)=32
      TIME(3)=28
      N=0
      DO 20 I=1,3
      N=N+TIME(I)
   20 CONTINUE
      WRITE (3,10) N
   10 FORMAT (1X,'FILMS ONLY',I4,' MIN')
      STOP
      END
