      DO 30 I=1,2
      DO 20 J=1,3
      WRITE (3,10) I,J
   10 FORMAT (1X,'ROW',I2,'  SEAT',I2)
   20 CONTINUE
   30 CONTINUE
      STOP
      END
