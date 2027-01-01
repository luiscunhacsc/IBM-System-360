      N=93
      CALL SPLIT(N,J,K)
      WRITE (3,10) J,K
   10 FORMAT (1X,I2,' H',I3,' MIN')
      STOP
      END
      SUBROUTINE SPLIT(N,IH,IM)
      IH=N/60
      IM=N-IH*60
      RETURN
      END
