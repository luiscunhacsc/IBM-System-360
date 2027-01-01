      N=93
      K=N/60
      M=N-60*K
      WRITE (3,10) K,M
   10 FORMAT (1X,I2,' H ',I2,' MIN')
      STOP
      END
