C     ROUND TRIP TIME IN SECONDS
      V=340.0
   10 READ (1,20) T
   20 FORMAT (F5.2)
      IF (T) 50,50,30
   30 D=V*T/2.0
      WRITE (3,40) T,D
   40 FORMAT (1X,F5.2,' S',F8.1,' M')
      GO TO 10
   50 STOP
      END
